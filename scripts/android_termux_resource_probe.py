#!/usr/bin/env python3
"""Read-only, offline Android/Termux resource probe for ClientFlow.

The probe reports coarse capabilities only. It never enrolls a device, executes
workloads, contacts a network, installs packages, or reads stable device IDs.
"""
from __future__ import annotations

import json
import os
import platform
import secrets
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

GPU_MODEL_PATHS = (
    Path("/sys/class/kgsl/kgsl-3d0/gpu_model"),
    Path("/sys/class/misc/mali0/device/name"),
)
SAFE_MODEL_CHARS = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ._()+/-")


def _safe_label(value: str | None, limit: int = 120) -> str | None:
    if not value:
        return None
    cleaned = "".join(ch for ch in value.strip() if ch in SAFE_MODEL_CHARS)
    cleaned = " ".join(cleaned.split())
    return cleaned[:limit] or None


def parse_meminfo(text: str) -> dict[str, int | None]:
    """Parse only MemTotal and MemAvailable; values are returned in bytes."""
    values: dict[str, int | None] = {"total_bytes": None, "available_bytes": None}
    keys = {"MemTotal": "total_bytes", "MemAvailable": "available_bytes"}
    for line in text.splitlines():
        parts = line.split()
        if len(parts) < 3 or parts[0].rstrip(":") not in keys:
            continue
        key = parts[0].rstrip(":")
        try:
            amount = int(parts[1])
        except (TypeError, ValueError):
            continue
        unit = parts[2].lower()
        if amount < 0 or unit not in {"kb", "kib"}:
            continue
        values[keys[key]] = amount * 1024
    return values


def read_meminfo(path: Path = Path("/proc/meminfo")) -> dict[str, int | None]:
    try:
        return parse_meminfo(path.read_text(encoding="utf-8", errors="replace"))
    except (OSError, PermissionError):
        return {"total_bytes": None, "available_bytes": None}


def read_gpu_model(paths: tuple[Path, ...] = GPU_MODEL_PATHS) -> str | None:
    """Read only two known GPU model nodes; never scan sysfs or /dev."""
    for path in paths:
        try:
            value = _safe_label(path.read_text(encoding="utf-8", errors="replace"))
        except (OSError, PermissionError):
            continue
        if value:
            return value
    return None


def gpu_vendor(model: str | None) -> str | None:
    if not model:
        return None
    lowered = model.lower()
    for needle, vendor in (
        ("adreno", "Qualcomm"),
        ("mali", "ARM"),
        ("powervr", "Imagination"),
        ("xclipse", "Samsung"),
    ):
        if needle in lowered:
            return vendor
    return None


def is_android(environment: dict[str, str] | None = None) -> bool:
    env = os.environ if environment is None else environment
    return bool(env.get("ANDROID_ROOT") or env.get("ANDROID_DATA") or Path("/system/build.prop").is_file())


def _nonnegative_int(value: Any) -> int | None:
    return value if isinstance(value, int) and not isinstance(value, bool) and value >= 0 else None


def build_profile(
    *,
    cpu_count: int | None,
    architecture: str | None,
    memory: dict[str, int | None],
    gpu_model: str | None,
    storage_available_bytes: int | None,
    android: bool,
    observed_at: str | None = None,
) -> dict[str, Any]:
    cpu_count = cpu_count if isinstance(cpu_count, int) and cpu_count > 0 else None
    total = _nonnegative_int(memory.get("total_bytes"))
    available = _nonnegative_int(memory.get("available_bytes"))
    storage_available = _nonnegative_int(storage_available_bytes)
    model = _safe_label(gpu_model)

    return {
        "schema_version": "1.0",
        "node_ref": "probe-" + secrets.token_hex(8),
        "node_class": "phone_edge" if android else "local_compute",
        "observed_at": observed_at or datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "capabilities": {
            "cpu": {
                "status": "available" if cpu_count is not None else "unknown",
                "logical_processors": cpu_count,
                "architecture": _safe_label(architecture, 64),
            },
            "memory": {
                "status": "available" if total is not None and available is not None else "unknown",
                "total_bytes": total,
                "available_bytes": available,
            },
            "gpu": {
                "status": "available" if model else "unknown",
                "vendor": gpu_vendor(model),
                "model": model,
                "runtime_verified": False,
                "dedicated_memory_bytes": None,
                "shared_memory_bytes": None,
            },
            "npu": {
                "status": "unknown",
                "vendor": None,
                "model": None,
                "runtime_verified": False,
                "dedicated_memory_bytes": None,
                "shared_memory_bytes": None,
            },
            "storage": {
                "status": "available" if storage_available is not None else "unknown",
                "available_bytes": storage_available,
            },
        },
        "runtime": {"provider": "unknown", "verified": False},
        "constraints": {
            "thermal_state": "unknown",
            "network_state": "unknown",
            "max_concurrent_jobs": 1,
        },
        "authorization": {
            "enrolled": False,
            "cloud_execution_allowed": False,
            "authorization_ref": None,
        },
    }


def collect_profile() -> dict[str, Any]:
    memory = read_meminfo()
    try:
        storage_available = shutil.disk_usage(Path.home()).free
    except (OSError, PermissionError):
        storage_available = None

    return build_profile(
        cpu_count=os.cpu_count(),
        architecture=platform.machine(),
        memory=memory,
        gpu_model=read_gpu_model(),
        storage_available_bytes=storage_available,
        android=is_android(),
    )


def main() -> int:
    print(json.dumps(collect_profile(), indent=2, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
