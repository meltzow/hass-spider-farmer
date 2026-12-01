# Isolated Home Assistant container lab

This lab runs the candidate with Home Assistant 2026.11.1 at
http://127.0.0.1:18124. It uses an independent configuration/database, a read-only
mount of this checkout's integration, two CPUs and a 2 GiB memory limit. There is
no host networking, privileged mode, Docker socket, USB/DBus mount or automatic
LAN discovery. No production HA files or credentials are mounted.

From the repository root (Linux/WSL, Docker with Compose):

```sh
./do dev
./do logs --tail=50
```

`./do dev` creates `development/private/config/configuration.yaml` from the
template only when it is missing. Repeated starts preserve your existing config,
onboarding, login and database. Open http://127.0.0.1:18124 after startup.
You can still use `docker compose` directly from `development/`.

Complete local onboarding, then add Spider Farmer with the existing email-code
login flow. The fresh lab config and credentials stay under `private/`, which is
ignored by Git and excluded from the developer handoff. Do not copy that directory
into an issue, repository, ZIP or support report. Alias values are personal data too.

The container isolates HA software and local state. Its cloud connection still
addresses the real controller: real outlet-power services would affect hardware,
and cloud alias writes affect the real app account. For the alias acceptance test,
read every name, save the originals privately, rename only one channel, read back,
restore in a finally step and verify all channels. Do not issue power services.
Another REST login may replace the app session; MQTT credentials are independent.

After editing integration Python, restart only this lab:

```sh
./do restart
```

Stop it without deleting private state:

```sh
./do stop
```

## Tests and coverage

The Docker lab and automated tests are independent. Tests use synthetic data,
mock REST responses and an in-memory MQTT broker; no Spider Farmer login or
running lab is needed. From the repository root:

```sh
./do setup                  # once: Python 3.14 + venv/pip required, downloads tools
./do tests                  # library AND HA tests (also the default for pytest)
./do tests -k outlet        # filter tests
./do tests tests_ha/test_outlet_names.py
./do coverage               # all tests, line + branch coverage
./do lint                   # ruff + formatting check
./do check                  # lint + formatting + all tests
```

Commands use the project's `.venv`; activating it is optional. `./do setup`
can be repeated to install the versions in `requirements-test.txt`. The pinned
HA test framework uses HA 2026.10.4; interactive acceptance uses HA 2026.11.1 in
Docker. Passing tests do not establish compatibility with every HA version.

Coverage prints missing lines and branches and writes `htmlcov/index.html`,
`coverage.xml` and `coverage.json` (all ignored by Git). It measures integration
code, including the embedded protocol library; it does not measure scripts,
test code, or physical hardware behavior. Passing coverage is not proof of
app feature parity. No minimum coverage threshold is enforced yet.

Measured on 2026-12-01 with the pinned test environment: 61 tests passed,
1,032/1,123 statements covered (91.9%), and 127/184 branches covered (69.0%).
Coverage.py's combined line/branch score is 88.7%. The outlet-name parser,
text entities and refresh button each reach 100%; alias-related failure paths
in the shared coordinator remain partly uncovered. Other gaps include MQTT
reconnects, timeouts and some actuator/error paths. The four command-runner tests
check initialization, preservation of existing config/state, failed starts and
argument handling with a simulated Docker executable; shell code is not part
of the Python coverage percentage.

For GitHub CI, use the same setup, lint and coverage commands and upload the
coverage reports as an artifact. HACS and hassfest validation are separate CI jobs.
`./do format` applies Python formatting; `./do help` lists all commands.

Use `./do` rather than bare `do`: `do` is a reserved word in Bash. No global
installation or shell configuration is needed. A Makefile or justfile would
provide similar shortcuts; this small dispatcher only needs Bash.

The image is pinned by version and manifest digest for reproducibility.
The official container installation reference is
https://www.home-assistant.io/installation/linux/ . This minimal cloud-only lab
intentionally omits the optional host integrations shown in the general guide.
