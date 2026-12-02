"""Grow light with brightness (level 0–100 %)."""

from __future__ import annotations

from datetime import date, time
from typing import Any

from homeassistant.components.light import ATTR_BRIGHTNESS, ColorMode, LightEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util.color import brightness_to_value, value_to_brightness

from .const import MODE_MANUAL
from .coordinator import SpiderFarmerConfigEntry, SpiderFarmerCoordinator
from .entity import SpiderFarmerEntity, async_track_entities, light_schedule
from .sfcloud.mqtt import config_at

LEVEL_RANGE = (1, 100)


def _plan_date(value: Any) -> str | None:
    """Decode the observed packed YYYY/MM/DD controller date, if valid."""
    if not isinstance(value, int) or isinstance(value, bool):
        return None
    year, month, day = value >> 16, (value >> 8) & 255, value & 255
    try:
        return date(year, month, day).isoformat()
    except ValueError:
        return None


def _plan_seconds(value: Any) -> int | None:
    return (
        value
        if isinstance(value, int) and not isinstance(value, bool) and 0 <= value < 86400
        else None
    )


def _plan_number(value: Any) -> int | float | None:
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def _plan_periods(light: dict[str, Any], key: str) -> list[dict[str, Any]]:
    periods = light.get(key)
    if not isinstance(periods, list):
        return []
    return [
        {
            "enabled": period.get("enabled") == 1,
            "start_seconds": _plan_seconds(period.get("startTime")),
            "end_seconds": _plan_seconds(period.get("endTime")),
            "brightness": _plan_number(period.get("brightness")),
            "weekmask": _plan_number(period.get("weekmask")),
            "fade_seconds": _plan_number(period.get("fadeTime")),
        }
        for period in periods[:8]
        if isinstance(period, dict)
    ]


def _plan_light(stage: dict[str, Any], key: str) -> dict[str, Any] | None:
    light = stage.get(key)
    if not isinstance(light, dict):
        return None
    return {
        "mode_type": _plan_number(light.get("modeType")),
        "time_periods": _plan_periods(light, "timePeriod"),
        "ppfd_periods": _plan_periods(light, "ppfdPeriod"),
    }


def _plan_targets(stage: dict[str, Any]) -> dict[str, Any] | None:
    target = stage.get("target")
    if not isinstance(target, dict):
        return None
    values = {}
    for key in ("temp", "humi", "co2"):
        item = target.get(key)
        if isinstance(item, dict):
            values[key] = {
                "day": _plan_number(item.get("targetDay")),
                "night": _plan_number(item.get("targetNight")),
                "deadband": _plan_number(item.get("deadband")),
            }
    day_time = target.get("dayTime")
    if isinstance(day_time, dict):
        values["day_period"] = {
            "start_seconds": _plan_seconds(day_time.get("startTime")),
            "end_seconds": _plan_seconds(day_time.get("endTime")),
        }
    return values


def plant_plan_summary(state: Any) -> dict[str, Any] | None:
    """Project bounded display fields, never the full writable config block."""
    plan = config_at(state.config, ["plan"])
    if not plan:
        return None
    stages = []
    raw_stages = plan.get("stage")
    for stage in raw_stages[:10] if isinstance(raw_stages, list) else []:
        if not isinstance(stage, dict):
            continue
        stages.append(
            {
                "label": stage.get("label") if isinstance(stage.get("label"), str) else None,
                "start_date": _plan_date(stage.get("startDate")),
                "end_date": _plan_date(stage.get("endDate")),
                "light1": _plan_light(stage, "light1"),
                "light2": _plan_light(stage, "light2"),
                "targets": _plan_targets(stage),
            }
        )
    return {"enabled": plan.get("enabled") == 1, "stages": stages}


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SpiderFarmerConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data
    async_track_entities(
        entry,
        async_add_entities,
        lambda: (
            SpiderFarmerLight(coordinator, serial)
            for serial, state in coordinator.mqtt.states.items()
            if "light" in (state.dev or {})
        ),
    )


class SpiderFarmerLight(SpiderFarmerEntity, LightEntity):
    """Light on the controller's light port.

    Switching or dimming puts the light into manual mode (`modeType` 0), like changing it
    in the app does; otherwise the schedule or PPFD mode would ignore the command.
    The light mode select switches back to the schedule.
    """

    _attr_translation_key = "light"
    _live_component = "light"
    _attr_color_mode = ColorMode.BRIGHTNESS
    _attr_supported_color_modes = {ColorMode.BRIGHTNESS}

    def __init__(self, coordinator: SpiderFarmerCoordinator, serial: str) -> None:
        super().__init__(coordinator, serial, "light")

    @property
    def _level(self) -> int | None:
        return self.live("light").get("level")

    @property
    def is_on(self) -> bool | None:
        level = self._level
        return None if level is None else level > 0

    @property
    def brightness(self) -> int | None:
        level = self._level
        return value_to_brightness(LEVEL_RANGE, level) if level else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        period = light_schedule(self.device_state)
        return {
            "mode_type": self.config("device", "light").get("modeType"),
            "plant_plan": plant_plan_summary(self.device_state),
            "daily_light_window": {
                "start_seconds": period.get("startTime"),
                "end_seconds": period.get("endTime"),
                "brightness": period.get("brightness"),
            }
            if period
            else None,
        }

    async def async_turn_on(self, **kwargs: Any) -> None:
        patch: dict[str, Any] = {"modeType": MODE_MANUAL, "mOnOff": 1}
        if ATTR_BRIGHTNESS in kwargs:
            patch["mLevel"] = max(
                1, round(brightness_to_value(LEVEL_RANGE, kwargs[ATTR_BRIGHTNESS]))
            )
        elif not self.config("device", "light").get("mLevel"):
            patch["mLevel"] = LEVEL_RANGE[1]
        await self.async_set_config(["device", "light"], patch)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self.async_set_config(["device", "light"], {"modeType": MODE_MANUAL, "mOnOff": 0})

    async def async_set_daily_light_schedule(
        self, start_time: time, end_time: time, brightness: int
    ) -> None:
        """Set and activate one daily window, including on an unconfigured light."""
        await self.coordinator.async_set_daily_light_schedule(
            self._serial, start_time, end_time, brightness
        )
