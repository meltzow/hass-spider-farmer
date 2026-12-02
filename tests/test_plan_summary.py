"""Read-only plant-plan projection from observed controller dates."""

from custom_components.spider_farmer.light import plant_plan_summary
from custom_components.spider_farmer.sfcloud.mqtt import DeviceState


def test_plant_plan_summary_uses_packed_dates_and_exposes_display_fields_only():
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
            {
                "label": "Flower",
                "start_date": "2026-12-01",
                "end_date": "2026-12-31",
                "light1": {"mode_type": 12, "time_periods": [], "ppfd_periods": []},
                "light2": None,
                "targets": {"temp": {"day": 25, "night": None, "deadband": None}},
            },
            {
                "label": "Bad",
                "start_date": None,
                "end_date": None,
                "light1": None,
                "light2": None,
                "targets": None,
            },
        ],
    }


def test_plant_plan_summary_projects_light_windows_and_environment_targets():
    state = DeviceState(
        config={
            "configFile": {
                "plan": {
                    "enabled": 0,
                    "stage": [
                        {
                            "label": "Growth",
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
                                    },
                                ],
                            },
                            "target": {
                                "dayTime": {"startTime": 14400, "endTime": 82800},
                                "temp": {"targetDay": 26, "targetNight": 23, "deadband": 3},
                            },
                        }
                    ],
                }
            }
        }
    )
    stage = plant_plan_summary(state)["stages"][0]
    assert stage["light1"]["time_periods"] == [
        {
            "enabled": True,
            "start_seconds": 7200,
            "end_seconds": 82800,
            "brightness": 100,
            "weekmask": 127,
            "fade_seconds": 900,
        }
    ]
    assert stage["targets"] == {
        "temp": {"day": 26, "night": 23, "deadband": 3},
        "day_period": {"start_seconds": 14400, "end_seconds": 82800},
    }
