# Isolated Home Assistant container lab

This lab runs the candidate with Home Assistant 2026.11.1 at
http://127.0.0.1:18124. It uses an independent configuration/database, a read-only
mount of this checkout's integration, two CPUs and a 2 GiB memory limit. There is
no host networking, privileged mode, Docker socket, USB/DBus mount or automatic
LAN discovery. No production HA files or credentials are mounted.

```sh
cd development
mkdir -p private/config
chmod 700 private private/config
cp configuration.yaml private/config/configuration.yaml
docker compose up -d
docker compose logs --tail=50
```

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
docker compose restart homeassistant
```

Stop it without deleting private state:

```sh
docker compose stop homeassistant
```

The image is pinned by version and manifest digest for reproducibility.
The official container installation reference is
https://www.home-assistant.io/installation/linux/ . This minimal cloud-only lab
intentionally omits the optional host integrations shown in the general guide.
