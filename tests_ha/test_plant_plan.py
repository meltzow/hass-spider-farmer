"""Plan control through the fake PS5 broker; no real controller writes."""

from copy import deepcopy
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from pytest_homeassistant_custom_component.common import MockConfigEntry

from .conftest import FakeBroker
from .test_entities import _setup

PLAN_SWITCH = "switch.tent_plant_plan"


def configured_plan() -> dict:
    return {
        "enabled": 0,
        "stage": [
            {
                "stageId": 1,
                "label": "Growth",
                "startDate": (2026 << 16) | (12 << 8) | 1,
                "endDate": (2026 << 16) | (12 << 8) | 15,
                "light1": {
                    "modeType": 1,
                    "timePeriod": [
                        {
                            "enabled": 1,
                            "startTime": 7200,
                            "endTime": 82800,
                            "brightness": 100,
                            "weekmask": 127,
                            "fadeTime": 900,
                        }
                    ],
                },
                "target": {"temp": {"targetDay": 26, "targetNight": 23, "deadband": 3}},
            }
        ],
    }


async def test_plan_switch_preserves_fresh_stages_and_confirms_readback(
    hass: HomeAssistant, config_entry: MockConfigEntry, broker: list[FakeBroker]
) -> None:
    await _setup(hass, config_entry)
    plan = configured_plan()
    broker[0].config["configFile"]["plan"] = deepcopy(plan)
    broker[0].reply("getConfigFile", deepcopy(broker[0].config))
    await hass.async_block_till_done()
    assert hass.states.get(PLAN_SWITCH).state == "off"
    assert (
        hass.states.get("light.tent_light").attributes["plant_plan"]["stages"][0]["light1"][
            "time_periods"
        ][0]["start_seconds"]
        == 7200
    )

    # App edits after an earlier HA state must be included in the fresh write.
    broker[0].config["configFile"]["plan"]["stage"][0]["target"]["humi"] = {"targetDay": 65}
    await hass.services.async_call("switch", "turn_on", {"entity_id": PLAN_SWITCH}, blocking=True)
    command = broker[0].commands[-1]
    assert command["keyPath"] == ["plan"]
    assert command["plan"]["enabled"] == 1
    assert command["plan"]["stage"][0]["target"]["humi"] == {"targetDay": 65}
    assert hass.states.get(PLAN_SWITCH).state == "on"

    await hass.services.async_call("switch", "turn_off", {"entity_id": PLAN_SWITCH}, blocking=True)
    assert broker[0].commands[-1]["plan"]["enabled"] == 0
    assert hass.states.get(PLAN_SWITCH).state == "off"


async def test_plan_switch_rejects_bad_fresh_read_without_writing(
    hass: HomeAssistant, config_entry: MockConfigEntry, broker: list[FakeBroker]
) -> None:
    await _setup(hass, config_entry)
    broker[0].config["configFile"]["plan"] = configured_plan()
    broker[0].reply("getConfigFile", deepcopy(broker[0].config))
    await hass.async_block_till_done()
    with patch.object(config_entry.runtime_data.mqtt, "query", return_value={"code": 500}):
        with pytest.raises(HomeAssistantError):
            await hass.services.async_call(
                "switch", "turn_on", {"entity_id": PLAN_SWITCH}, blocking=True
            )
    assert broker[0].commands == []


async def test_plan_switch_rejects_missing_controller_readback(
    hass: HomeAssistant, config_entry: MockConfigEntry, broker: list[FakeBroker]
) -> None:
    await _setup(hass, config_entry)
    broker[0].config["configFile"]["plan"] = configured_plan()
    broker[0].reply("getConfigFile", deepcopy(broker[0].config))
    await hass.async_block_till_done()
    stale = deepcopy(broker[0].config)
    with patch.object(
        config_entry.runtime_data.mqtt, "query", return_value={"code": 200, "data": stale}
    ):
        with pytest.raises(HomeAssistantError):
            await hass.services.async_call(
                "switch", "turn_on", {"entity_id": PLAN_SWITCH}, blocking=True
            )
    assert broker[0].commands[-1]["plan"]["enabled"] == 1
    assert hass.states.get(PLAN_SWITCH).state == "off"
