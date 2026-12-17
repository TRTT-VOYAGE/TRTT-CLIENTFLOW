# Android / Termux Resource Probe

**Status:** Implemented on feature branch — Owner Review Required  
**Architecture:** [ClientFlow Hybrid Hardware Resource Architecture](./CLIENTFLOW-HYBRID-HARDWARE-RESOURCE-ARCHITECTURE.md)  
**Phase 1 dependency:** Offline Resource Profile & Scheduler Core

## Purpose

This standard-library-only Python probe emits a ClientFlow Resource Profile from information already visible to the Termux app sandbox. It is a diagnostic collector, not a node-enrollment or task-execution agent.

## Run on an Android device with Python available

From the repository root:

```sh
python scripts/android_termux_resource_probe.py
```

The command prints one JSON profile to the terminal. It does not create a file or send the result anywhere. Review the output before sharing it.

## What it reads

- Logical CPU count and a coarse CPU architecture label from Python's standard library.
- Only `MemTotal` and `MemAvailable` from `/proc/meminfo`.
- Free bytes for the Termux home filesystem through `shutil.disk_usage`; no filesystem traversal.
- At most two exact, known GPU model paths: KGSL's `gpu_model` and the Mali `device/name` node.
- Android classification from the `ANDROID_ROOT` / `ANDROID_DATA` environment markers or the existence of `/system/build.prop`.

The probe does not run shell commands or `getprop`, enumerate `/dev`, scan sysfs, inspect installed apps, or read phone numbers, contacts, account data, serial numbers, IMEI, Android ID, hostnames or usernames.

## Interpretation and fail-closed behavior

- CPU and memory are reported available only when their coarse values can be read.
- A GPU model found in a known sysfs node is hardware evidence only. `runtime_verified` remains false, so Phase 1 will not schedule GPU work.
- GPU dedicated and shared memory are always null in this probe; Android shared RAM is not presented as dedicated VRAM.
- NPU remains `unknown`. HiAI libraries or a running HiAI service do not establish that a usable NPU device and inference runtime are exposed to Termux. This probe does not attempt NPU inference.
- Missing or permission-denied information remains unknown; it is not reported as zero or unavailable.
- The node reference is random and regenerated for each run. It is not persistent enrollment identity.
- `authorization.enrolled` is false and `cloud_execution_allowed` is false. This output is not eligible for scheduler execution until a separately designed, Owner-approved enrollment flow exists.

## Privacy and execution boundary

- Python standard library only; no package installation.
- No root access, network, telemetry, subprocess, shell, background service or workload execution.
- No output file, persistent identifier or customer payload.
- No cloud AI API, Cloud GPU, paid service or automatic fallback.

## Tests

Run on a machine with Python 3:

```sh
python -m unittest discover -s tests -p "test_android_termux_resource_probe.py" -v
```

The tests use mocked inputs and do not require Android hardware. They validate parsing, unknown capability handling, non-persistent references, privacy boundaries and the unenrolled/cloud-disabled state.

**Physical execution on the Owner's ART-L29N phone: NOT TESTED by repository CI.** Run the probe locally only after reviewing and merging this PR. Do not paste the entire profile publicly if you prefer not to share device capacity details.

**HUMAN LEADS. AI ASSISTS. GITHUB PROVES.**
