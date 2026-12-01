"""Read-only plant-plan projection from observed controller dates."""

from custom_components.spider_farmer.light import plant_plan_summary
from custom_components.spider_farmer.sfcloud.mqtt import DeviceState


def test_plant_plan_summary_uses_packed_dates_and_only_exposes_phase_metadata():
    state = DeviceState(
        config={
            "configFile": {
                "plan": {
                    "enabled": 1,
                    "stage": [
                        {
                            "label": "Flower",
                            "startDate": (2026 << 16) | (12 << 8) | 1,
                            "endDate": (2026 << 16) | (12 << 8) | 31,
                            "target": {"temp": {"targetDay": 25}},
                            "light1": {"modeType": 12},
                        },
                        {"label": "Bad", "startDate": 123},
                    ],
                }
            }
        }
    )
    assert plant_plan_summary(state) == {
        "enabled": True,
        "stages": [
            {"label": "Flower", "start_date": "2026-12-01", "end_date": "2026-12-31"},
            {"label": "Bad", "start_date": None, "end_date": None},
        ],
    }
