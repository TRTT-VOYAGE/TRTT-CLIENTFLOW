import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from android_termux_resource_probe import (  # noqa: E402
    build_profile,
    gpu_vendor,
    is_android,
    parse_meminfo,
    read_gpu_model,
)


class AndroidTermuxResourceProbeTests(unittest.TestCase):
    def test_meminfo_parses_only_total_and_available_memory(self):
        result = parse_meminfo(
            "MemTotal:       4096000 kB\n"
            "MemFree:         120000 kB\n"
            "MemAvailable:   2048000 kB\n"
            "SwapTotal:       500000 kB\n"
        )
        self.assertEqual(result["total_bytes"], 4096000 * 1024)
        self.assertEqual(result["available_bytes"], 2048000 * 1024)

    def test_meminfo_missing_or_malformed_values_remain_unknown(self):
        result = parse_meminfo("MemTotal: broken kB\n")
        self.assertIsNone(result["total_bytes"])
        self.assertIsNone(result["available_bytes"])

    def test_android_detection_uses_environment_markers(self):
        self.assertTrue(is_android({"ANDROID_ROOT": "/system"}))
        self.assertTrue(is_android({"ANDROID_DATA": "/data"}))
        self.assertFalse(is_android({}))

    def test_gpu_model_is_read_only_from_allowlisted_paths(self):
        class FakePath:
            def __init__(self, value):
                self.value = value

            def read_text(self, **kwargs):
                return self.value

        self.assertEqual(read_gpu_model((FakePath("Adreno (TM) 610"),)), "Adreno (TM) 610")
        self.assertEqual(gpu_vendor("Mali-G52"), "ARM")
        self.assertEqual(gpu_vendor("unknown-renderer"), None)

    def test_gpu_model_does_not_claim_runtime_or_vram(self):
        profile = build_profile(
            cpu_count=8,
            architecture="aarch64",
            memory={"total_bytes": 4_000_000_000, "available_bytes": 1_000_000_000},
            gpu_model="Mali-G52",
            storage_available_bytes=500_000_000,
            android=True,
            observed_at="2026-12-17T00:00:00Z",
        )
        gpu = profile["capabilities"]["gpu"]
        self.assertEqual(gpu["status"], "available")
        self.assertFalse(gpu["runtime_verified"])
        self.assertIsNone(gpu["dedicated_memory_bytes"])
        self.assertIsNone(gpu["shared_memory_bytes"])

    def test_npu_stays_unknown_even_when_other_hardware_is_detected(self):
        profile = build_profile(
            cpu_count=8,
            architecture="aarch64",
            memory={"total_bytes": 4_000_000_000, "available_bytes": 1_000_000_000},
            gpu_model=None,
            storage_available_bytes=500_000_000,
            android=True,
        )
        npu = profile["capabilities"]["npu"]
        self.assertEqual(npu["status"], "unknown")
        self.assertFalse(npu["runtime_verified"])
        self.assertIsNone(npu["model"])

    def test_probe_is_unenrolled_and_cloud_is_disabled(self):
        profile = build_profile(
            cpu_count=4,
            architecture="armv7l",
            memory={"total_bytes": None, "available_bytes": None},
            gpu_model=None,
            storage_available_bytes=None,
            android=True,
        )
        self.assertFalse(profile["authorization"]["enrolled"])
        self.assertFalse(profile["authorization"]["cloud_execution_allowed"])
        self.assertRegex(profile["node_ref"], r"^probe-[a-f0-9]{16}$")
        self.assertNotIn("serial", json.dumps(profile).lower())
        self.assertNotIn("imei", json.dumps(profile).lower())

    def test_each_probe_uses_a_fresh_nonpersistent_reference(self):
        args = dict(
            cpu_count=4,
            architecture="arm64",
            memory={"total_bytes": 1000, "available_bytes": 500},
            gpu_model=None,
            storage_available_bytes=100,
            android=True,
        )
        first = build_profile(**args)
        second = build_profile(**args)
        self.assertNotEqual(first["node_ref"], second["node_ref"])

    def test_non_android_environment_is_not_mislabeled_as_phone(self):
        profile = build_profile(
            cpu_count=2,
            architecture="x86_64",
            memory={"total_bytes": 1000, "available_bytes": 500},
            gpu_model=None,
            storage_available_bytes=100,
            android=False,
        )
        self.assertEqual(profile["node_class"], "local_compute")


if __name__ == "__main__":
    unittest.main()
