"""The plan switch must never resend an older copy of the stage list."""

import asyncio
from types import SimpleNamespace

from custom_components.spider_farmer.coordinator import SpiderFarmerCoordinator


async def test_plan_switch_sends_only_enabled_flag() -> None:
    sent = []

    class FakeMqtt:
        async def query(self, serial, method, timeout):
            enabled = 1 if sent else 0
            return {
                "code": 200,
                "data": {"configFile": {"plan": {"enabled": enabled, "stage": [{"stageId": 7}]}}},
            }

        async def set_config_value(self, serial, key_path, value):
            sent.append((serial, key_path, value))

    coordinator = object.__new__(SpiderFarmerCoordinator)
    coordinator.devices = {"S1": SimpleNamespace(product_type="SF-GGS-PS5")}
    coordinator._command_locks = {"S1": asyncio.Lock()}
    coordinator.mqtt = FakeMqtt()
    coordinator.async_update_listeners = lambda: None

    await coordinator.async_set_plant_plan_enabled("S1", True)

    assert sent == [("S1", ["plan", "enabled"], 1)]
