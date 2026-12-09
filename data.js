// 自動由 程式/run_all_experiments.py 從 評估結果/summary.json 同步，請勿手動竄改數字
window.DECK_DATA = {
  "generated_at": "2026-12-03 12:47:54",
  "title": "這顆 64KB 的晶片，撐得過量子時代嗎？",
  "subtitle": "資源受限物聯網的後量子密碼瓶頸、分片癱瘓攻擊與邊界代理防禦",
  "team": [
    {
      "name": "林廷叡",
      "id": "M11509108",
      "part": "一、量子危機與 Mosca 倒數"
    },
    {
      "name": "蔡語涵",
      "id": "M11509123",
      "part": "二、64KB 記憶體帳單與 127B 分片攻擊"
    },
    {
      "name": "陳緯哲",
      "id": "M11409114",
      "part": "三、邊界閘道實作與風險管理"
    }
  ],
  "benchmark": {
    "meta": {
      "generated_at": "2026-12-03 12:47:39",
      "standards": [
        "NIST FIPS 203 (ML-KEM)",
        "NIST FIPS 204 (ML-DSA)",
        "NIST IR 8547 Final (Oct 2026)"
      ],
      "note": "位元組長度由照 NIST 標準實作的開源程式庫（kyber-py、dilithium-py、cryptography）實際跑出來；Cortex-M4 的記憶體與週期取自 mupq/pqm4 的 benchmarks.md；毫秒是用 48 MHz 換算的假設。"
    },
    "crypto_measurements": {
      "kem_and_kex": [
        {
          "name": "X25519 (ECDH)",
          "standard": "RFC 7748 (古典／量子脆弱)",
          "quantum_safe": false,
          "pk_bytes": 32,
          "sk_bytes": 32,
          "ct_or_share_bytes": 32,
          "ss_bytes": 32,
          "wire_exchange_bytes": 64,
          "host_median_ms": 0.092,
          "impl_note": "cryptography (OpenSSL C)"
        },
        {
          "name": "ML-KEM-512",
          "standard": "NIST FIPS 203 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 800,
          "sk_bytes": 1632,
          "ct_or_share_bytes": 768,
          "ss_bytes": 32,
          "wire_exchange_bytes": 1568,
          "host_keygen_ms": 1.022,
          "host_encaps_ms": 1.51,
          "host_decaps_ms": 2.148,
          "host_median_ms": 4.68,
          "impl_note": "kyber-py (純 Python 參考實作)"
        },
        {
          "name": "ML-KEM-768",
          "standard": "NIST FIPS 203 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 1184,
          "sk_bytes": 2400,
          "ct_or_share_bytes": 1088,
          "ss_bytes": 32,
          "wire_exchange_bytes": 2272,
          "host_keygen_ms": 1.744,
          "host_encaps_ms": 2.336,
          "host_decaps_ms": 3.189,
          "host_median_ms": 7.269,
          "impl_note": "kyber-py (純 Python 參考實作)"
        },
        {
          "name": "ML-KEM-1024",
          "standard": "NIST FIPS 203 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 1568,
          "sk_bytes": 3168,
          "ct_or_share_bytes": 1568,
          "ss_bytes": 32,
          "wire_exchange_bytes": 3136,
          "host_keygen_ms": 2.636,
          "host_encaps_ms": 3.349,
          "host_decaps_ms": 4.381,
          "host_median_ms": 10.366,
          "impl_note": "kyber-py (純 Python 參考實作)"
        }
      ],
      "signatures": [
        {
          "name": "Ed25519 (ECC)",
          "standard": "RFC 8032 (古典／量子脆弱)",
          "quantum_safe": false,
          "pk_bytes": 32,
          "sk_bytes": 32,
          "sig_bytes": 64,
          "pk_plus_sig_bytes": 96,
          "host_sign_ms": 0.021,
          "host_verify_ms": 0.057,
          "impl_note": "cryptography (OpenSSL C)"
        },
        {
          "name": "RSA-2048 (PSS)",
          "standard": "PKCS #1 v2.2 (古典／量子脆弱)",
          "quantum_safe": false,
          "pk_bytes": 294,
          "sk_bytes": 1192,
          "sig_bytes": 256,
          "pk_plus_sig_bytes": 550,
          "host_sign_ms": 0.453,
          "host_verify_ms": 0.017,
          "impl_note": "cryptography (OpenSSL C)"
        },
        {
          "name": "ML-DSA-44",
          "standard": "NIST FIPS 204 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 1312,
          "sk_bytes": 2560,
          "sig_bytes": 2420,
          "pk_plus_sig_bytes": 3732,
          "host_keygen_ms": 3.144,
          "host_sign_ms": 17.204,
          "host_sign_min_ms": 8.456,
          "host_sign_max_ms": 70.606,
          "host_verify_ms": 3.909,
          "impl_note": "dilithium-py (純 Python 參考實作)"
        },
        {
          "name": "ML-DSA-65",
          "standard": "NIST FIPS 204 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 1952,
          "sk_bytes": 4032,
          "sig_bytes": 3309,
          "pk_plus_sig_bytes": 5261,
          "host_keygen_ms": 5.382,
          "host_sign_ms": 22.311,
          "host_sign_min_ms": 12.209,
          "host_sign_max_ms": 73.475,
          "host_verify_ms": 5.954,
          "impl_note": "dilithium-py (純 Python 參考實作)"
        },
        {
          "name": "ML-DSA-87",
          "standard": "NIST FIPS 204 (抗量子)",
          "quantum_safe": true,
          "pk_bytes": 2592,
          "sk_bytes": 4896,
          "sig_bytes": 4627,
          "pk_plus_sig_bytes": 7219,
          "host_keygen_ms": 8.093,
          "host_sign_ms": 33.187,
          "host_sign_min_ms": 17.765,
          "host_sign_max_ms": 105.949,
          "host_verify_ms": 9.506,
          "impl_note": "dilithium-py (純 Python 參考實作)"
        }
      ],
      "symmetric": {
        "name": "AES-256-GCM (PSK)",
        "standard": "NIST SP 800-38D (抗 Grover 128-bit)",
        "quantum_safe": true,
        "key_bytes": 32,
        "nonce_bytes": 12,
        "tag_bytes": 16,
        "wire_frame_bytes": 58,
        "host_encrypt_ms": 0.0,
        "host_decrypt_ms": 0.0
      }
    },
    "ratios": {
      "kem768_pk_vs_x25519": 37.0,
      "kem768_wire_vs_x25519": 35.5,
      "dsa44_pk_vs_ed25519": 41.0,
      "dsa44_sig_vs_ed25519": 37.8,
      "dsa44_total_vs_ed25519": 38.9,
      "dsa44_m4fstack_slowdown_vs_m4f": 3.08
    },
    "pqm4_cortex_m4": {
      "source": "mupq/pqm4 benchmarks.md (https://github.com/mupq/pqm4/blob/master/benchmarks.md)",
      "mcu": "ARM Cortex-M4（pqm4：NUCLEO-L4R5ZI，週期數在快閃記憶體不用等待的低時脈下量）",
      "ref_clock_mhz": 48.0,
      "kem": {
        "ml-kem-512": {
          "clean": {
            "stack_keygen": 6152,
            "stack_encaps": 8784,
            "stack_decaps": 9560,
            "cyc_keygen": 595793,
            "cyc_encaps": 700605,
            "cyc_decaps": 888653
          },
          "m4fspeed": {
            "stack_keygen": 4372,
            "stack_encaps": 5436,
            "stack_decaps": 5412,
            "cyc_keygen": 392423,
            "cyc_encaps": 390881,
            "cyc_decaps": 428167
          },
          "m4fstack": {
            "stack_keygen": 2300,
            "stack_encaps": 2348,
            "stack_decaps": 2332,
            "cyc_keygen": 392224,
            "cyc_encaps": 392864,
            "cyc_decaps": 430202
          }
        },
        "ml-kem-768": {
          "clean": {
            "stack_keygen": 10248,
            "stack_encaps": 13384,
            "stack_decaps": 14480,
            "cyc_keygen": 988722,
            "cyc_encaps": 1138225,
            "cyc_decaps": 1387984
          },
          "m4fspeed": {
            "stack_keygen": 5396,
            "stack_encaps": 6468,
            "stack_decaps": 6452,
            "cyc_keygen": 642096,
            "cyc_encaps": 658754,
            "cyc_decaps": 707827
          },
          "m4fstack": {
            "stack_keygen": 2820,
            "stack_encaps": 2860,
            "stack_decaps": 2844,
            "cyc_keygen": 644195,
            "cyc_encaps": 664654,
            "cyc_decaps": 714194
          }
        },
        "ml-kem-1024": {
          "clean": {
            "stack_keygen": 15128,
            "stack_encaps": 18776,
            "stack_decaps": 20352,
            "cyc_keygen": 1536343,
            "cyc_encaps": 1708071,
            "cyc_decaps": 2020327
          },
          "m4fspeed": {
            "stack_keygen": 6436,
            "stack_encaps": 7500,
            "stack_decaps": 7484,
            "cyc_keygen": 1018976,
            "cyc_encaps": 1031565,
            "cyc_decaps": 1094008
          },
          "m4fstack": {
            "stack_keygen": 3332,
            "stack_encaps": 3372,
            "stack_decaps": 3356,
            "cyc_keygen": 1020202,
            "cyc_encaps": 1037953,
            "cyc_decaps": 1100982
          }
        }
      },
      "dsa": {
        "ml-dsa-44": {
          "clean": {
            "stack_keygen": 38304,
            "stack_sign": 51976,
            "stack_verify": 36308,
            "cyc_keygen": 1874405,
            "cyc_sign_avg": 7925955,
            "cyc_sign_min": 3322507,
            "cyc_sign_max": 33055004,
            "cyc_verify": 2063096
          },
          "m4f": {
            "stack_keygen": 38296,
            "stack_sign": 44816,
            "stack_verify": 8912,
            "cyc_keygen": 1426025,
            "cyc_sign_avg": 3943121,
            "cyc_sign_min": 1812557,
            "cyc_sign_max": 17009165,
            "cyc_verify": 1421623
          },
          "m4fstack": {
            "stack_keygen": 4408,
            "stack_sign": 5080,
            "stack_verify": 2712,
            "cyc_keygen": 1799062,
            "cyc_sign_avg": 12134284,
            "cyc_sign_min": 3901973,
            "cyc_sign_max": 65357843,
            "cyc_verify": 3242333
          }
        },
        "ml-dsa-65": {
          "clean": {
            "stack_keygen": 60832,
            "stack_sign": 79624,
            "stack_verify": 57736,
            "cyc_keygen": 3205533,
            "cyc_sign_avg": 12359056,
            "cyc_sign_min": 5098254,
            "cyc_sign_max": 70122163,
            "cyc_verify": 3377305
          },
          "m4f": {
            "stack_keygen": 60824,
            "stack_sign": 68872,
            "stack_verify": 9888,
            "cyc_keygen": 2516006,
            "cyc_sign_avg": 6193171,
            "cyc_sign_min": 2918295,
            "cyc_sign_max": 26008621,
            "cyc_verify": 2415944
          },
          "m4fstack": {
            "stack_keygen": 4408,
            "stack_sign": 6616,
            "stack_verify": 2712,
            "cyc_keygen": 3412622,
            "cyc_sign_avg": 24421526,
            "cyc_sign_min": 6735243,
            "cyc_sign_max": 164688347,
            "cyc_verify": 5732397
          }
        },
        "ml-dsa-87": {
          "clean": {
            "stack_keygen": 97696,
            "stack_sign": 122740,
            "stack_verify": 92948,
            "cyc_keygen": 5341863,
            "cyc_sign_avg": 15579513,
            "cyc_sign_min": 7954385,
            "cyc_sign_max": 82615659,
            "cyc_verify": 5610203
          },
          "m4f": {
            "stack_keygen": 97688,
            "stack_sign": 107892,
            "stack_verify": 12060,
            "cyc_keygen": 4275859,
            "cyc_sign_avg": 7947380,
            "cyc_sign_min": 4880711,
            "cyc_sign_max": 29357607,
            "cyc_verify": 4193104
          },
          "m4fstack": {
            "stack_keygen": 4408,
            "stack_sign": 8144,
            "stack_verify": 2720,
            "cyc_keygen": 5820537,
            "cyc_sign_avg": 33357899,
            "cyc_sign_min": 11168408,
            "cyc_sign_max": 170850278,
            "cyc_verify": 9911514
          }
        },
        "fndsa_provisional-512": {
          "m4f": {
            "stack_keygen": 14348,
            "stack_sign": 41952,
            "stack_verify": 2976,
            "cyc_sign_avg": 22469685,
            "cyc_verify": 396949
          }
        }
      }
    },
    "sram_budgets": {
      "sram_bytes": 65536,
      "ref_clock_mhz": 48.0,
      "estimate_note": "後量子各列的密碼運算取自 pqm4 實測；傳統 DTLS（4 KB）和邊界閘道（1 KB）的密碼運算是假設；其他各項是假設或由規格長度推出，所以總數是估算",
      "low_os_bytes": 8192,
      "profiles": [
        {
          "id": "classical_dtls",
          "label": "傳統 DTLS（X25519 + Ed25519）",
          "quantum_safe": false,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 552,
              "basis": "兩張精簡 Ed25519 憑證，每張約 276 B（假設）"
            },
            "keys": {
              "bytes": 96,
              "basis": "X25519 與 Ed25519 金鑰"
            }
          },
          "crypto_peak_bytes": 4096,
          "crypto_peak_basis": "假設：Curve25519／Ed25519 運算堆疊（未量測）",
          "total_bytes": 32392,
          "total_kb": 31.6,
          "pct_of_64kb": 49.4,
          "fits_64kb": true,
          "total_kb_low_os": 21.6,
          "fits_64kb_low_os": true,
          "note": "裝得下，但 RSA、ECC 在 NIST IR 8547 中 2030 年後棄用、2035 年後禁用",
          "max_os_net_kb": 50.4,
          "flash_movable_bytes": 0,
          "total_kb_consts_in_flash": 31.6
        },
        {
          "id": "pqc_kem_only",
          "label": "門鎖用預先共享金鑰＋ML-KEM-768 直接和雲端交握（不用簽章）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 1088,
              "basis": "收到的 ML-KEM-768 密文（FIPS 203）"
            },
            "keys": {
              "bytes": 2432,
              "basis": "ML-KEM-768 私鑰 2,400 B（含公鑰）＋32 B 預先共享金鑰"
            }
          },
          "crypto_peak_bytes": 6468,
          "crypto_peak_basis": "pqm4 ml-kem-768 m4fspeed（三個函式中最大的 6,468 B）",
          "total_bytes": 37636,
          "total_kb": 36.8,
          "pct_of_64kb": 57.4,
          "fits_64kb": true,
          "total_kb_low_os": 26.8,
          "fits_64kb_low_os": true,
          "note": "裝得下；身分靠預先共享金鑰證明（TLS 1.3 的 psk_dhe_ke 是這種組合，RFC 9846），雲端要保管每一台門鎖的金鑰",
          "max_os_net_kb": 45.2,
          "flash_movable_bytes": 0,
          "total_kb_consts_in_flash": 36.8
        },
        {
          "id": "pqc_falcon_verify",
          "label": "門鎖用 ML-KEM-768＋Falcon-512 驗章，自己用預先共享金鑰證明身分",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 3486,
              "basis": "收到的兩級 Falcon-512 憑證鏈（公鑰 897 B＋簽章 666 B＋約 180 B 欄位）"
            },
            "keys": {
              "bytes": 3329,
              "basis": "ML-KEM-768 私鑰＋信任根的 Falcon 公鑰 897 B＋32 B 預先共享金鑰"
            }
          },
          "crypto_peak_bytes": 6468,
          "crypto_peak_basis": "pqm4 fndsa_provisional-512 m4f 驗章 2,976 B（小於 ML-KEM 的 6,468 B）",
          "total_bytes": 40931,
          "total_kb": 40.0,
          "pct_of_64kb": 62.5,
          "fits_64kb": true,
          "total_kb_low_os": 30.0,
          "fits_64kb_low_os": true,
          "note": "裝得下；Falcon 的簽章很耗記憶體，驗章很省",
          "max_os_net_kb": 42.0,
          "flash_movable_bytes": 897,
          "total_kb_consts_in_flash": 39.1
        },
        {
          "id": "pqc_verify_only",
          "label": "後量子，門鎖只驗證對方、自己不簽章（ML-KEM-768＋ML-DSA-44 驗章）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 7824,
              "basis": "收到的兩級 ML-DSA-44 憑證鏈"
            },
            "keys": {
              "bytes": 3712,
              "basis": "ML-KEM-768 金鑰＋信任根公鑰 1,312 B"
            }
          },
          "crypto_peak_bytes": 8912,
          "crypto_peak_basis": "pqm4 ml-dsa-44 m4f 驗章 8,912 B（大於 ML-KEM 的 6,468 B）",
          "total_bytes": 48096,
          "total_kb": 47.0,
          "pct_of_64kb": 73.4,
          "fits_64kb": true,
          "total_kb_low_os": 37.0,
          "fits_64kb_low_os": true,
          "note": "裝得下；門鎖自己的身分要另外靠預先共享金鑰等方式證明",
          "max_os_net_kb": 35.0,
          "flash_movable_bytes": 1312,
          "total_kb_consts_in_flash": 45.7
        },
        {
          "id": "pqc_mutual_m4f",
          "label": "後量子雙向驗證，門鎖也要簽章（ML-DSA-44 速度版 m4f）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 7824,
              "basis": "收到的兩級 ML-DSA-44 憑證鏈"
            },
            "keys": {
              "bytes": 10184,
              "basis": "ML-KEM 金鑰＋自己的 ML-DSA-44 私鑰 2,560 B、憑證、信任根公鑰"
            }
          },
          "crypto_peak_bytes": 44816,
          "crypto_peak_basis": "pqm4 ml-dsa-44 m4f 簽章 44,816 B",
          "total_bytes": 90472,
          "total_kb": 88.4,
          "pct_of_64kb": 138.0,
          "fits_64kb": false,
          "total_kb_low_os": 78.4,
          "fits_64kb_low_os": false,
          "note": "超過 64KB；把作業系統加網路壓到 8 KB 也一樣超過",
          "max_os_net_kb": -6.4,
          "flash_movable_bytes": 7752,
          "total_kb_consts_in_flash": 80.8,
          "sign_avg_ms_48mhz": 82.1,
          "sign_max_ms_48mhz": 354.4,
          "sign_max_over_min": 9.38
        },
        {
          "id": "pqc_mutual_m4fstack",
          "label": "後量子雙向驗證，簽章改用省記憶體版（ML-DSA-44 m4fstack）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 7824,
              "basis": "收到的兩級 ML-DSA-44 憑證鏈"
            },
            "keys": {
              "bytes": 10184,
              "basis": "同上"
            }
          },
          "crypto_peak_bytes": 5080,
          "crypto_peak_basis": "pqm4 ml-dsa-44 m4fstack 簽章 5,080 B",
          "total_bytes": 50736,
          "total_kb": 49.5,
          "pct_of_64kb": 77.4,
          "fits_64kb": true,
          "total_kb_low_os": 39.5,
          "fits_64kb_low_os": true,
          "note": "裝得下，但簽章平均變慢約 3 倍，最慢一次要等更久",
          "max_os_net_kb": 32.5,
          "flash_movable_bytes": 7752,
          "total_kb_consts_in_flash": 42.0,
          "sign_avg_ms_48mhz": 252.8,
          "sign_max_ms_48mhz": 1361.6,
          "sign_max_over_min": 16.75
        },
        {
          "id": "pqc_mutual_dsa65_m4f",
          "label": "後量子雙向驗證，較高強度（ML-DSA-65 m4f）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：精簡 RTOS、6LoWPAN/UDP 網路堆疊、驅動與應用程式"
            },
            "dtls_state": {
              "bytes": 4096,
              "basis": "假設：DTLS 連線狀態與對稱金鑰排程"
            },
            "reassembly": {
              "bytes": 5120,
              "basis": "RIOT 預設 4 個重組槽 × 1,280 B（RFC 4944 的 MTU）"
            },
            "handshake_buffer": {
              "bytes": 10882,
              "basis": "收到的兩級 ML-DSA-65 憑證鏈"
            },
            "keys": {
              "bytes": 13825,
              "basis": "ML-KEM 金鑰＋ML-DSA-65 私鑰 4,032 B、憑證、信任根公鑰"
            }
          },
          "crypto_peak_bytes": 68872,
          "crypto_peak_basis": "pqm4 ml-dsa-65 m4f 簽章 68,872 B（光這一項就超過 65,536 B）",
          "total_bytes": 121227,
          "total_kb": 118.4,
          "pct_of_64kb": 185.0,
          "fits_64kb": false,
          "total_kb_low_os": 108.4,
          "fits_64kb_low_os": false,
          "note": "簽章一次的記憶體就超過整顆 64KB",
          "max_os_net_kb": -36.4,
          "flash_movable_bytes": 11393,
          "total_kb_consts_in_flash": 107.3,
          "sign_avg_ms_48mhz": 129.0,
          "sign_max_ms_48mhz": 541.8,
          "sign_max_over_min": 8.91
        },
        {
          "id": "edge_proxy_device",
          "label": "邊界閘道下的門鎖（預先共享金鑰 AES-256-GCM，單一訊框）",
          "quantum_safe": true,
          "parts": {
            "rtos_net": {
              "bytes": 18432,
              "basis": "假設：同上"
            },
            "counter_state": {
              "bytes": 1024,
              "basis": "假設：防重放計數器與狀態"
            },
            "keys": {
              "bytes": 256,
              "basis": "32 B 金鑰＋AES 金鑰排程"
            },
            "frame_buffer": {
              "bytes": 128,
              "basis": "一個 802.15.4 訊框（不用重組槽，6LoWPAN 切片模組不編進去）"
            }
          },
          "crypto_peak_bytes": 1024,
          "crypto_peak_basis": "假設：AES-256-GCM 運算堆疊",
          "total_bytes": 20864,
          "total_kb": 20.4,
          "pct_of_64kb": 31.8,
          "fits_64kb": true,
          "total_kb_low_os": 10.4,
          "fits_64kb_low_os": true,
          "note": "不切片，也不做非對稱運算",
          "max_os_net_kb": 61.6,
          "flash_movable_bytes": 0,
          "total_kb_consts_in_flash": 20.4
        }
      ]
    },
    "mosca_matrix": {
      "base_year": 2026,
      "y_years": 2,
      "y_basis": "假設：換掉或升級一批裝置要 2 年",
      "z_survey": {
        "source": "Global Risk Institute, Quantum Threat Timeline Report 2025（2026 年 3 月發布）",
        "within_10_years_pct": "28～49%",
        "within_15_years_pct": "51～70%"
      },
      "nist_ir_8547": {
        "published": "2026-10",
        "deprecated_after": 2030,
        "disallowed_after": 2035,
        "scope": "NIST 標準與美國聯邦系統；業界多半跟進"
      },
      "devices": [
        {
          "device": "智慧電表",
          "x_years": 15,
          "x_basis": "業界規劃壽命約 15 年（範圍 10～20 年）",
          "source": "英國政府智慧電表成本效益分析（BEIS，2019）、DNV（2018）、Blunomy 替澳洲配電業者 CitiPower、Powercor、United Energy 做的研究（2025，收在澳洲能源監理局 AER 的審查文件）",
          "y_years": 2,
          "x_plus_y": 17,
          "over_10": true,
          "over_15": true,
          "still_in_use_2035_if_installed_2026": true,
          "retire_year_if_installed_2026": 2041
        },
        {
          "device": "汽車上的電子系統",
          "x_years": 13,
          "x_basis": "美國車輛平均車齡 12.8 年（2025）",
          "source": "S&P Global Mobility（2025）",
          "y_years": 2,
          "x_plus_y": 15,
          "over_10": true,
          "over_15": false,
          "still_in_use_2035_if_installed_2026": true,
          "retire_year_if_installed_2026": 2039
        },
        {
          "device": "智慧門鎖",
          "x_years": 10,
          "x_basis": "假設值（找不到可靠的統計）",
          "source": null,
          "y_years": 2,
          "x_plus_y": 12,
          "over_10": true,
          "over_15": false,
          "still_in_use_2035_if_installed_2026": true,
          "retire_year_if_installed_2026": 2036
        }
      ]
    }
  },
  "frag_dos": {
    "meta": {
      "seed": 20261202,
      "trials_per_point": 5000,
      "notes": [
        "q 是 802.15.4 鏈路層重送 3 次之後，一片還是沒送到的機率（殘餘遺失率）。",
        "一個 IP 封包最大 1,280 B（RFC 4944），交握會先拆成數個 IP 封包，每個再切成 80 B 的片段（鏈路層加密照 RFC 4944 的 AES-CCM-64 扣 13 B）。",
        "DTLS 1.2 計時器到期整趟重送（RFC 6347 §4.2.4）；DTLS 1.3 只重送對方還沒確認的封包（RFC 9147 §5.8.1）；最多 4 輪（0、1、3、7 秒開始）。",
        "重組槽 4 個：逾時 3 秒或 60 秒（RFC 4944 上限）、槽滿丟新封包；RIOT 預設是逾時 3 秒、槽滿踢掉最久沒收到片段的那一筆。",
        "攻擊者在無線範圍內、拿得到全網共用的鏈路層金鑰，送假的第一片佔槽；隨機送（卜瓦松）或算好時間送（固定間隔）。"
      ],
      "references": [
        "RFC 4944 §4、§5.3",
        "RFC 6347 §4.2.3、§4.2.4",
        "RFC 9147 §5.8",
        "RFC 7252（MAX_RETRANSMIT = 4）",
        "RFC 7959",
        "Hummen et al., ACM WiSec 2013",
        "RIOT CONFIG_GNRC_SIXLOWPAN_FRAG_RBUF_SIZE = 4、RBUF_TIMEOUT = 3 s、預設踢掉最舊的（CONFIG_GNRC_SIXLOWPAN_FRAG_RBUF_DO_NOT_OVERRIDE 沒開）",
        "IEEE 802.15.4 macMaxFrameRetries 預設 3"
      ]
    },
    "sizes": {
      "phy_max": 127,
      "mac_hdr_fcs": 25,
      "ll_security": 13,
      "frag1_hdr": 4,
      "fragn_hdr": 5,
      "unfrag_max": 89,
      "frag_payload": 80,
      "ipv6_mtu": 1280,
      "hs_per_packet": 1207,
      "psk_frame_bytes": 44,
      "psk_frame_frags": 1,
      "frame_time_s": 0.005,
      "dtls_round_starts_s": [
        0.0,
        1.0,
        3.0,
        7.0
      ],
      "mac_max_frame_retries": 3,
      "independent_loss_example": {
        "raw_loss_pct": 5.0,
        "residual_after_retries_pct": 0.000625
      }
    },
    "flights": {
      "classical": {
        "label": "傳統 DTLS（X25519 + Ed25519 憑證）伺服器回應",
        "bytes": 520,
        "note": "估計值：X25519 公鑰 32 B、Ed25519 簽章 64 B、兩張精簡憑證與 DTLS 欄位",
        "ip_packets": 1,
        "frags_per_packet": [
          7
        ],
        "total_frags": 7
      },
      "pqc_compact": {
        "label": "後量子 DTLS 伺服器回應（ML-KEM-768 密文＋ML-DSA-44 公鑰＋一個簽章，不含憑證鏈）",
        "bytes": 5000,
        "note": "ML-KEM-768 密文 1,088 B（FIPS 203）＋ML-DSA-44 公鑰 1,312 B 與簽章 2,420 B（FIPS 204）＋約 180 B 欄位",
        "ip_packets": 5,
        "frags_per_packet": [
          16,
          16,
          16,
          16,
          3
        ],
        "total_frags": 67
      },
      "pqc_client_hello": {
        "label": "門鎖送出的 ClientHello（帶 ML-KEM-768 公鑰）",
        "bytes": 1304,
        "note": "ML-KEM-768 公鑰 1,184 B（FIPS 203）＋約 120 B 欄位",
        "ip_packets": 2,
        "frags_per_packet": [
          16,
          2
        ],
        "total_frags": 18
      },
      "pqc_client_auth": {
        "label": "雙向驗證時門鎖自己送的憑證、CertificateVerify 和 Finished",
        "bytes": 6402,
        "note": "一張 ML-DSA-44 憑證（公鑰＋簽章＋約 180 B 欄位）＋CertificateVerify 簽章 2,420 B＋Finished",
        "ip_packets": 6,
        "frags_per_packet": [
          16,
          16,
          16,
          16,
          16,
          6
        ],
        "total_frags": 86
      },
      "psk_mlkem_server": {
        "label": "預先共享金鑰＋ML-KEM-768 的伺服器回應（ServerHello 帶密文，加上 Finished）",
        "bytes": 1258,
        "note": "ML-KEM-768 密文 1,088 B＋約 170 B 欄位（不用憑證和簽章）",
        "ip_packets": 2,
        "frags_per_packet": [
          16,
          1
        ],
        "total_frags": 17
      },
      "psk_mlkem_client": {
        "label": "預先共享金鑰＋ML-KEM-768 的 ClientHello（帶公鑰和金鑰識別碼）",
        "bytes": 1384,
        "note": "ML-KEM-768 公鑰 1,184 B＋約 200 B 欄位（含預先共享金鑰的識別碼和 binder）",
        "ip_packets": 2,
        "frags_per_packet": [
          16,
          3
        ],
        "total_frags": 19
      },
      "pqc_server_cert": {
        "label": "後量子 DTLS 伺服器回應（伺服器也送帶 CA 簽章的憑證，不含中間憑證）",
        "bytes": 7420,
        "note": "密文＋一張 ML-DSA-44 憑證（公鑰＋CA 簽章＋約 180 B 欄位）＋CertificateVerify 簽章；pqc_compact 假設門鎖已經有伺服器的公鑰",
        "ip_packets": 7,
        "frags_per_packet": [
          16,
          16,
          16,
          16,
          16,
          16,
          3
        ],
        "total_frags": 99
      },
      "pqc_chain": {
        "label": "後量子 DTLS 伺服器回應（兩級 ML-DSA-44 憑證鏈）",
        "bytes": 11332,
        "note": "密文＋兩張憑證（每張公鑰＋簽章＋約 180 B 欄位）＋CertificateVerify 簽章",
        "ip_packets": 10,
        "frags_per_packet": [
          16,
          16,
          16,
          16,
          16,
          16,
          16,
          16,
          16,
          7
        ],
        "total_frags": 151
      }
    },
    "edhoc_reference": {
      "static_dh": {
        "label": "EDHOC 靜態 DH（RFC 9529 §3）",
        "sizes": [
          39,
          45,
          19
        ],
        "frames": [
          1,
          1,
          1
        ]
      },
      "signature": {
        "label": "EDHOC 簽章＋X.509（RFC 9529 §2）",
        "sizes": [
          37,
          116,
          90
        ],
        "frames": [
          1,
          2,
          2
        ]
      }
    },
    "loss_sweep": [
      {
        "q_pct": 0.0,
        "classical": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 7.0,
          "dtls13_expected_frags": 7.0
        },
        "pqc_compact": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 67.0,
          "dtls13_expected_frags": 67.0
        },
        "pqc_client_hello": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 18.0,
          "dtls13_expected_frags": 18.0
        },
        "pqc_client_auth": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 86.0,
          "dtls13_expected_frags": 86.0
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 17.0,
          "dtls13_expected_frags": 17.0
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 19.0,
          "dtls13_expected_frags": 19.0
        },
        "pqc_server_cert": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 99.0,
          "dtls13_expected_frags": 99.0
        },
        "pqc_chain": {
          "first_round_all_pct": 100.0,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 151.0,
          "dtls13_expected_frags": 151.0
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 100.0,
          "expected_frames": 158.0
        },
        "edge_proxy_frame": {
          "success_pct": 100.0,
          "expected_frames": 1.0
        }
      },
      {
        "q_pct": 0.5,
        "classical": {
          "first_round_all_pct": 96.55,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 7.2,
          "dtls13_expected_frags": 7.2
        },
        "pqc_compact": {
          "first_round_all_pct": 71.47,
          "success_4_rounds_pct": 99.99,
          "dtls12_expected_frags": 87.8,
          "dtls13_expected_frags": 72.4
        },
        "pqc_client_hello": {
          "first_round_all_pct": 91.37,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 19.7,
          "dtls13_expected_frags": 19.4
        },
        "pqc_client_auth": {
          "first_round_all_pct": 64.98,
          "success_4_rounds_pct": 99.98,
          "dtls12_expected_frags": 118.9,
          "dtls13_expected_frags": 92.9
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 91.83,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 18.5,
          "dtls13_expected_frags": 18.3
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 90.92,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 20.9,
          "dtls13_expected_frags": 20.4
        },
        "pqc_server_cert": {
          "first_round_all_pct": 60.88,
          "success_4_rounds_pct": 99.98,
          "dtls12_expected_frags": 141.5,
          "dtls13_expected_frags": 107.1
        },
        "pqc_chain": {
          "first_round_all_pct": 46.91,
          "success_4_rounds_pct": 99.97,
          "dtls12_expected_frags": 239.8,
          "dtls13_expected_frags": 163.3
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 100.0,
          "expected_frames": 159.2
        },
        "edge_proxy_frame": {
          "success_pct": 100.0,
          "expected_frames": 1.005
        }
      },
      {
        "q_pct": 1.0,
        "classical": {
          "first_round_all_pct": 93.21,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 7.5,
          "dtls13_expected_frags": 7.5
        },
        "pqc_compact": {
          "first_round_all_pct": 51.0,
          "success_4_rounds_pct": 99.81,
          "dtls12_expected_frags": 106.5,
          "dtls13_expected_frags": 78.2
        },
        "pqc_client_hello": {
          "first_round_all_pct": 83.45,
          "success_4_rounds_pct": 99.95,
          "dtls12_expected_frags": 21.4,
          "dtls13_expected_frags": 20.8
        },
        "pqc_client_auth": {
          "first_round_all_pct": 42.13,
          "success_4_rounds_pct": 99.76,
          "dtls12_expected_frags": 146.5,
          "dtls13_expected_frags": 100.3
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 84.29,
          "success_4_rounds_pct": 99.95,
          "dtls12_expected_frags": 20.1,
          "dtls13_expected_frags": 19.8
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 82.62,
          "success_4_rounds_pct": 99.95,
          "dtls12_expected_frags": 22.8,
          "dtls13_expected_frags": 21.9
        },
        "pqc_server_cert": {
          "first_round_all_pct": 36.97,
          "success_4_rounds_pct": 99.71,
          "dtls12_expected_frags": 175.8,
          "dtls13_expected_frags": 115.8
        },
        "pqc_chain": {
          "first_round_all_pct": 21.92,
          "success_4_rounds_pct": 99.56,
          "dtls12_expected_frags": 301.4,
          "dtls13_expected_frags": 176.5
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 100.0,
          "expected_frames": 160.4
        },
        "edge_proxy_frame": {
          "success_pct": 100.0,
          "expected_frames": 1.01
        }
      },
      {
        "q_pct": 2.0,
        "classical": {
          "first_round_all_pct": 86.81,
          "success_4_rounds_pct": 99.97,
          "dtls12_expected_frags": 8.1,
          "dtls13_expected_frags": 8.1
        },
        "pqc_compact": {
          "first_round_all_pct": 25.83,
          "success_4_rounds_pct": 97.69,
          "dtls12_expected_frags": 140.6,
          "dtls13_expected_frags": 91.1
        },
        "pqc_client_hello": {
          "first_round_all_pct": 69.51,
          "success_4_rounds_pct": 99.42,
          "dtls12_expected_frags": 25.3,
          "dtls13_expected_frags": 24.1
        },
        "pqc_client_auth": {
          "first_round_all_pct": 17.6,
          "success_4_rounds_pct": 97.11,
          "dtls12_expected_frags": 194.6,
          "dtls13_expected_frags": 116.7
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 70.93,
          "success_4_rounds_pct": 99.42,
          "dtls12_expected_frags": 23.6,
          "dtls13_expected_frags": 23.0
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 68.12,
          "success_4_rounds_pct": 99.42,
          "dtls12_expected_frags": 27.0,
          "dtls13_expected_frags": 25.2
        },
        "pqc_server_cert": {
          "first_round_all_pct": 13.53,
          "success_4_rounds_pct": 96.56,
          "dtls12_expected_frags": 234.2,
          "dtls13_expected_frags": 135.0
        },
        "pqc_chain": {
          "first_round_all_pct": 4.73,
          "success_4_rounds_pct": 94.85,
          "dtls12_expected_frags": 399.8,
          "dtls13_expected_frags": 205.9
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 100.0,
          "expected_frames": 162.9
        },
        "edge_proxy_frame": {
          "success_pct": 100.0,
          "expected_frames": 1.02
        }
      },
      {
        "q_pct": 3.0,
        "classical": {
          "first_round_all_pct": 80.8,
          "success_4_rounds_pct": 99.86,
          "dtls12_expected_frags": 8.7,
          "dtls13_expected_frags": 8.7
        },
        "pqc_compact": {
          "first_round_all_pct": 12.99,
          "success_4_rounds_pct": 91.43,
          "dtls12_expected_frags": 171.5,
          "dtls13_expected_frags": 105.2
        },
        "pqc_client_hello": {
          "first_round_all_pct": 57.8,
          "success_4_rounds_pct": 97.78,
          "dtls12_expected_frags": 29.4,
          "dtls13_expected_frags": 27.6
        },
        "pqc_client_auth": {
          "first_round_all_pct": 7.28,
          "success_4_rounds_pct": 89.34,
          "dtls12_expected_frags": 236.7,
          "dtls13_expected_frags": 134.6
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 59.58,
          "success_4_rounds_pct": 97.79,
          "dtls12_expected_frags": 27.4,
          "dtls13_expected_frags": 26.5
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 56.06,
          "success_4_rounds_pct": 97.78,
          "dtls12_expected_frags": 31.4,
          "dtls13_expected_frags": 28.8
        },
        "pqc_server_cert": {
          "first_round_all_pct": 4.9,
          "success_4_rounds_pct": 87.42,
          "dtls12_expected_frags": 284.4,
          "dtls13_expected_frags": 156.1
        },
        "pqc_chain": {
          "first_round_all_pct": 1.01,
          "success_4_rounds_pct": 81.64,
          "dtls12_expected_frags": 480.3,
          "dtls13_expected_frags": 237.9
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 99.99,
          "expected_frames": 165.4
        },
        "edge_proxy_frame": {
          "success_pct": 99.9999,
          "expected_frames": 1.031
        }
      },
      {
        "q_pct": 5.0,
        "classical": {
          "first_round_all_pct": 69.83,
          "success_4_rounds_pct": 99.17,
          "dtls12_expected_frags": 9.9,
          "dtls13_expected_frags": 9.9
        },
        "pqc_compact": {
          "first_round_all_pct": 3.22,
          "success_4_rounds_pct": 66.09,
          "dtls12_expected_frags": 220.4,
          "dtls13_expected_frags": 134.6
        },
        "pqc_client_hello": {
          "first_round_all_pct": 39.72,
          "success_4_rounds_pct": 90.17,
          "dtls12_expected_frags": 37.8,
          "dtls13_expected_frags": 35.0
        },
        "pqc_client_auth": {
          "first_round_all_pct": 1.21,
          "success_4_rounds_pct": 59.33,
          "dtls12_expected_frags": 298.6,
          "dtls13_expected_frags": 172.0
        },
        "psk_mlkem_server": {
          "first_round_all_pct": 41.81,
          "success_4_rounds_pct": 90.17,
          "dtls12_expected_frags": 35.2,
          "dtls13_expected_frags": 33.8
        },
        "psk_mlkem_client": {
          "first_round_all_pct": 37.74,
          "success_4_rounds_pct": 90.14,
          "dtls12_expected_frags": 40.4,
          "dtls13_expected_frags": 36.3
        },
        "pqc_server_cert": {
          "first_round_all_pct": 0.62,
          "success_4_rounds_pct": 53.74,
          "dtls12_expected_frags": 354.2,
          "dtls13_expected_frags": 200.2
        },
        "pqc_chain": {
          "first_round_all_pct": 0.04,
          "success_4_rounds_pct": 39.1,
          "dtls12_expected_frags": 573.4,
          "dtls13_expected_frags": 305.0
        },
        "coap_blockwise_pqc_compact": {
          "blocks": 79,
          "success_pct": 99.93,
          "expected_frames": 170.7
        },
        "edge_proxy_frame": {
          "success_pct": 99.9994,
          "expected_frames": 1.053
        }
      }
    ],
    "multihop": [
      {
        "hops": 1,
        "q_per_hop_pct": 1.0,
        "q_end_to_end_pct": 1.0,
        "pqc_compact": {
          "first_round_all_pct": 51.0,
          "success_4_rounds_pct": 99.81,
          "dtls12_expected_frags": 106.5,
          "dtls13_expected_frags": 78.2
        },
        "classical": {
          "first_round_all_pct": 93.21,
          "success_4_rounds_pct": 100.0,
          "dtls12_expected_frags": 7.5,
          "dtls13_expected_frags": 7.5
        }
      },
      {
        "hops": 2,
        "q_per_hop_pct": 1.0,
        "q_end_to_end_pct": 1.99,
        "pqc_compact": {
          "first_round_all_pct": 26.01,
          "success_4_rounds_pct": 97.73,
          "dtls12_expected_frags": 140.2,
          "dtls13_expected_frags": 91.0
        },
        "classical": {
          "first_round_all_pct": 86.87,
          "success_4_rounds_pct": 99.97,
          "dtls12_expected_frags": 8.1,
          "dtls13_expected_frags": 8.1
        }
      },
      {
        "hops": 3,
        "q_per_hop_pct": 1.0,
        "q_end_to_end_pct": 2.97,
        "pqc_compact": {
          "first_round_all_pct": 13.26,
          "success_4_rounds_pct": 91.69,
          "dtls12_expected_frags": 170.7,
          "dtls13_expected_frags": 104.7
        },
        "classical": {
          "first_round_all_pct": 80.97,
          "success_4_rounds_pct": 99.87,
          "dtls12_expected_frags": 8.6,
          "dtls13_expected_frags": 8.6
        }
      }
    ],
    "slot_cfgs": [
      {
        "id": "drop_3s",
        "label": "4 個槽、逾時 3 秒，槽滿丟新封包",
        "slots": 4,
        "timeout": 3.0,
        "policy": "drop_new"
      },
      {
        "id": "drop_60s",
        "label": "4 個槽、逾時 60 秒（RFC 4944 上限），槽滿丟新封包",
        "slots": 4,
        "timeout": 60.0,
        "policy": "drop_new"
      },
      {
        "id": "riot_evict",
        "label": "RIOT 預設：4 個槽、逾時 3 秒，槽滿踢掉最久沒收到片段的那一筆",
        "slots": 4,
        "timeout": 3.0,
        "policy": "evict_oldest"
      }
    ],
    "slots_no_attack": [
      {
        "cfg": "drop_3s",
        "q_pct": 0.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "q_pct": 1.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 99.64,
        "ci95_pct": [
          99.43,
          99.77
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.1
      },
      {
        "cfg": "drop_3s",
        "q_pct": 2.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 99.98,
        "ci95_pct": [
          99.89,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.0
      },
      {
        "cfg": "drop_3s",
        "q_pct": 2.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 96.6,
        "ci95_pct": [
          96.06,
          97.07
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 143.5
      },
      {
        "cfg": "drop_3s",
        "q_pct": 5.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 98.96,
        "ci95_pct": [
          98.64,
          99.21
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 10.0
      },
      {
        "cfg": "drop_3s",
        "q_pct": 5.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 55.04,
        "ci95_pct": [
          53.66,
          56.41
        ],
        "median_time_s": 3.34,
        "avg_frags_sent": 231.1
      },
      {
        "cfg": "drop_60s",
        "q_pct": 0.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_60s",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_60s",
        "q_pct": 1.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 96.56,
        "ci95_pct": [
          96.02,
          97.03
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.4
      },
      {
        "cfg": "drop_60s",
        "q_pct": 2.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 99.98,
        "ci95_pct": [
          99.89,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.1
      },
      {
        "cfg": "drop_60s",
        "q_pct": 2.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 79.2,
        "ci95_pct": [
          78.05,
          80.3
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 149.1
      },
      {
        "cfg": "drop_60s",
        "q_pct": 5.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 99.08,
        "ci95_pct": [
          98.78,
          99.31
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 10.0
      },
      {
        "cfg": "drop_60s",
        "q_pct": 5.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 18.76,
        "ci95_pct": [
          17.7,
          19.87
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 241.5
      },
      {
        "cfg": "riot_evict",
        "q_pct": 0.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "q_pct": 1.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.4
      },
      {
        "cfg": "riot_evict",
        "q_pct": 2.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 99.96,
        "ci95_pct": [
          99.85,
          99.99
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.1
      },
      {
        "cfg": "riot_evict",
        "q_pct": 2.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 97.58,
        "ci95_pct": [
          97.12,
          97.97
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 141.8
      },
      {
        "cfg": "riot_evict",
        "q_pct": 5.0,
        "flight": "classical",
        "trials": 5000,
        "success_pct": 99.22,
        "ci95_pct": [
          98.94,
          99.43
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 9.9
      },
      {
        "cfg": "riot_evict",
        "q_pct": 5.0,
        "flight": "pqc_compact",
        "trials": 5000,
        "success_pct": 65.92,
        "ci95_pct": [
          64.59,
          67.22
        ],
        "median_time_s": 3.34,
        "avg_frags_sent": 221.5
      }
    ],
    "attack": [
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 99.92,
        "ci95_pct": [
          99.79,
          99.97
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 9.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 96.26,
        "ci95_pct": [
          95.7,
          96.75
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 12.4
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 69.8,
        "ci95_pct": [
          68.51,
          71.06
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 19.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.1
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 71.3
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 99.86,
        "ci95_pct": [
          99.71,
          99.93
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 86.3
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 95.98,
        "ci95_pct": [
          95.4,
          96.49
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 118.8
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 71.42,
        "ci95_pct": [
          70.15,
          72.66
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 181.8
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.4
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 99.94,
        "ci95_pct": [
          99.82,
          99.98
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 99.48,
        "ci95_pct": [
          99.24,
          99.64
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 9.7
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 95.0,
        "ci95_pct": [
          94.36,
          95.57
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 13.1
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 67.06,
        "ci95_pct": [
          65.74,
          68.35
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 19.4
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 99.64,
        "ci95_pct": [
          99.43,
          99.77
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.1
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 99.8,
        "ci95_pct": [
          99.63,
          99.89
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.9
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 99.64,
        "ci95_pct": [
          99.43,
          99.77
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.5
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 99.62,
        "ci95_pct": [
          99.41,
          99.76
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.7
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 99.48,
        "ci95_pct": [
          99.24,
          99.64
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 111.3
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 98.96,
        "ci95_pct": [
          98.64,
          99.21
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 119.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 95.22,
        "ci95_pct": [
          94.59,
          95.78
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 140.0
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 83.5,
        "ci95_pct": [
          82.45,
          84.5
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 168.1
      },
      {
        "cfg": "drop_3s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 52.28,
        "ci95_pct": [
          50.89,
          53.66
        ],
        "median_time_s": 3.34,
        "avg_frags_sent": 214.1
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.6
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 99.88,
        "ci95_pct": [
          99.74,
          99.94
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.1
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 99.72,
        "ci95_pct": [
          99.53,
          99.83
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.6
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 99.86,
        "ci95_pct": [
          99.71,
          99.93
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 108.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 99.6,
        "ci95_pct": [
          99.38,
          99.74
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.7
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 99.78,
        "ci95_pct": [
          99.61,
          99.88
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.8
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 99.62,
        "ci95_pct": [
          99.41,
          99.76
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 108.4
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 99.44,
        "ci95_pct": [
          99.19,
          99.61
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 113.4
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 90.48,
        "ci95_pct": [
          89.64,
          91.26
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 146.6
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_3s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 98.24,
        "ci95_pct": [
          97.84,
          98.57
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 86.08,
        "ci95_pct": [
          85.09,
          87.01
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 11.2
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 69.7,
        "ci95_pct": [
          68.41,
          70.96
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 16.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 51.4,
        "ci95_pct": [
          50.01,
          52.78
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 20.6
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 32.32,
        "ci95_pct": [
          31.04,
          33.63
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 24.2
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 21.36,
        "ci95_pct": [
          20.25,
          22.52
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 25.6
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 11.74,
        "ci95_pct": [
          10.88,
          12.66
        ],
        "median_time_s": 3.04,
        "avg_frags_sent": 26.8
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 5.24,
        "ci95_pct": [
          4.66,
          5.89
        ],
        "median_time_s": 3.04,
        "avg_frags_sent": 27.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 98.54,
        "ci95_pct": [
          98.17,
          98.84
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 71.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 86.64,
        "ci95_pct": [
          85.67,
          87.55
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.3
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 69.28,
        "ci95_pct": [
          67.99,
          70.54
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 154.3
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 52.14,
        "ci95_pct": [
          50.75,
          53.52
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 197.7
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 32.76,
        "ci95_pct": [
          31.47,
          34.07
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 231.2
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 22.04,
        "ci95_pct": [
          20.91,
          23.21
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 243.7
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 13.3,
        "ci95_pct": [
          12.39,
          14.27
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 254.1
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 5.1,
        "ci95_pct": [
          4.52,
          5.75
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 262.9
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 98.0,
        "ci95_pct": [
          97.57,
          98.35
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 86.3,
        "ci95_pct": [
          85.32,
          87.23
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 11.3
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 66.48,
        "ci95_pct": [
          65.16,
          67.78
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 16.6
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 49.08,
        "ci95_pct": [
          47.7,
          50.47
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 21.1
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 31.08,
        "ci95_pct": [
          29.81,
          32.38
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 24.4
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 19.42,
        "ci95_pct": [
          18.35,
          20.54
        ],
        "median_time_s": 3.04,
        "avg_frags_sent": 25.9
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 12.02,
        "ci95_pct": [
          11.15,
          12.95
        ],
        "median_time_s": 3.04,
        "avg_frags_sent": 26.8
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 4.3,
        "ci95_pct": [
          3.77,
          4.9
        ],
        "median_time_s": 1.03,
        "avg_frags_sent": 27.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 96.56,
        "ci95_pct": [
          96.02,
          97.03
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.4
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 85.22,
        "ci95_pct": [
          84.21,
          86.18
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 124.6
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 63.72,
        "ci95_pct": [
          62.38,
          65.04
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 162.8
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 44.16,
        "ci95_pct": [
          42.79,
          45.54
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 201.6
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 29.76,
        "ci95_pct": [
          28.51,
          31.04
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 230.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 18.62,
        "ci95_pct": [
          17.57,
          19.72
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 247.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 10.84,
        "ci95_pct": [
          10.01,
          11.73
        ],
        "median_time_s": 3.34,
        "avg_frags_sent": 257.7
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 6.14,
        "ci95_pct": [
          5.51,
          6.84
        ],
        "median_time_s": 3.34,
        "avg_frags_sent": 262.0
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 2.72,
        "ci95_pct": [
          2.3,
          3.21
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 265.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 99.9,
        "ci95_pct": [
          99.77,
          99.96
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 92.66,
        "ci95_pct": [
          91.9,
          93.35
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 8.5
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 28.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 96.34,
        "ci95_pct": [
          95.78,
          96.83
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 108.3
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 88.24,
        "ci95_pct": [
          87.32,
          89.1
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 118.7
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 50.42,
        "ci95_pct": [
          49.03,
          51.81
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 166.7
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "drop_60s",
        "mode": "timed",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 0.0,
        "ci95_pct": [
          0.0,
          0.08
        ],
        "median_time_s": null,
        "avg_frags_sent": 268.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 0.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 67.0
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 99.98,
        "ci95_pct": [
          99.89,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 99.98,
        "ci95_pct": [
          99.89,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.4
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "attack_bytes_per_s_max": 0.0,
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.4
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.02,
        "attack_bytes_per_s_max": 2.5,
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.3
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.05,
        "attack_bytes_per_s_max": 6.4,
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "attack_bytes_per_s_max": 12.7,
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 1.34,
        "avg_frags_sent": 107.1
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.2,
        "attack_bytes_per_s_max": 25.4,
        "trials": 5000,
        "success_pct": 99.78,
        "ci95_pct": [
          99.61,
          99.88
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.4
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.5,
        "attack_bytes_per_s_max": 63.5,
        "trials": 5000,
        "success_pct": 99.76,
        "ci95_pct": [
          99.58,
          99.86
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.5
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 1.0,
        "attack_bytes_per_s_max": 127.0,
        "trials": 5000,
        "success_pct": 99.74,
        "ci95_pct": [
          99.56,
          99.85
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.7
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 2.0,
        "attack_bytes_per_s_max": 254.0,
        "trials": 5000,
        "success_pct": 99.84,
        "ci95_pct": [
          99.68,
          99.92
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 107.1
      },
      {
        "cfg": "riot_evict",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 5.0,
        "attack_bytes_per_s_max": 635.0,
        "trials": 5000,
        "success_pct": 99.82,
        "ci95_pct": [
          99.66,
          99.91
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 106.3
      }
    ],
    "attack_dtls13_check": [
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.0,
        "dtls": "1.3",
        "trials": 5000,
        "success_pct": 100.0,
        "ci95_pct": [
          99.92,
          100.0
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 7.5
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "classical",
        "attack_pps": 0.1,
        "dtls": "1.3",
        "trials": 5000,
        "success_pct": 66.22,
        "ci95_pct": [
          64.9,
          67.52
        ],
        "median_time_s": 0.04,
        "avg_frags_sent": 16.7
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.0,
        "dtls": "1.3",
        "trials": 5000,
        "success_pct": 98.84,
        "ci95_pct": [
          98.5,
          99.1
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 78.3
      },
      {
        "cfg": "drop_60s",
        "mode": "random",
        "q_pct": 1.0,
        "flight": "pqc_compact",
        "attack_pps": 0.1,
        "dtls": "1.3",
        "trials": 5000,
        "success_pct": 45.7,
        "ci95_pct": [
          44.32,
          47.08
        ],
        "median_time_s": 0.34,
        "avg_frags_sent": 180.4
      }
    ],
    "attack_saturation": {
      "drop_3s": {
        "pps": 1.3333,
        "one_frame_every_s": 0.75,
        "bytes_per_s_max": 169.3
      },
      "drop_60s": {
        "pps": 0.0667,
        "one_frame_every_s": 15.0,
        "bytes_per_s_max": 8.5
      }
    },
    "erlang_all_slots_busy_pct": {
      "drop_3s@0.1": 0.03,
      "drop_3s@1.0": 20.61,
      "drop_3s@5.0": 75.32,
      "drop_60s@0.1": 46.96,
      "drop_60s@1.0": 93.45,
      "drop_60s@5.0": 98.67
    },
    "self_check_sim_vs_formula": [
      {
        "q_pct": 1.0,
        "sim_pct": 99.74,
        "ci95": [
          99.56,
          99.85
        ],
        "analytic_pct": 99.81
      },
      {
        "q_pct": 5.0,
        "sim_pct": 66.88,
        "ci95": [
          65.56,
          68.17
        ],
        "analytic_pct": 66.09
      }
    ],
    "dtls13_vs_12": [
      {
        "q_pct": 1.0,
        "dtls12": {
          "trials": 5000,
          "success_pct": 99.8,
          "ci95_pct": [
            99.63,
            99.89
          ],
          "median_time_s": 0.34,
          "avg_frags_sent": 105.5
        },
        "dtls13": {
          "trials": 5000,
          "success_pct": 99.66,
          "ci95_pct": [
            99.46,
            99.79
          ],
          "median_time_s": 0.34,
          "avg_frags_sent": 78.6
        }
      },
      {
        "q_pct": 5.0,
        "dtls12": {
          "trials": 5000,
          "success_pct": 55.3,
          "ci95_pct": [
            53.92,
            56.67
          ],
          "median_time_s": 3.34,
          "avg_frags_sent": 231.1
        },
        "dtls13": {
          "trials": 5000,
          "success_pct": 56.28,
          "ci95_pct": [
            54.9,
            57.65
          ],
          "median_time_s": 3.08,
          "avg_frags_sent": 147.3
        }
      }
    ]
  },
  "edge_proxy": {
    "meta": {
      "timestamp": "2026-12-03 12:47:54",
      "architecture": "一個 Python 程式裡的三種節點（裝置、邊界閘道、雲端），用本機 UDP／TCP socket 互傳",
      "local_crypto": "每台一把預先共享金鑰，AES-256-GCM，一筆資料一個 802.15.4 訊框（UDP 內容 <= 79 B，不切片）；nonce 分方向；門鎖和閘道的計數器都不倒退",
      "upstream_crypto": "X25519＋ML-KEM-768（FIPS 203）混合交換金鑰、雙方都用 ML-DSA-44（FIPS 204）簽整段交握、Finished、工作金鑰分三把、AES-256-GCM（雲端的確認也有加密）",
      "command_auth": "開門指令：每台門鎖和手機共用一把指令金鑰，HMAC（門鎖編號＋挑戰值＋指令），閘道只轉送"
    },
    "summary": {
      "tests_passed": 12,
      "tests_total": 12,
      "legit_delivered": 99,
      "cloud_verified_records": 99,
      "attack_packets_blocked": 382,
      "attack_packets_by_test": {
        "T1": 1,
        "T4": 20,
        "T5": 20,
        "T6": 20,
        "T7": 20,
        "T8": 200,
        "T9": 60,
        "T11": 21,
        "T12": 20
      },
      "attack_test_categories": 9,
      "naive_reboot_frame_rejected": 1,
      "rejected_breakdown": {
        "replay_rejected": 41,
        "bad_gcm_tag": 90,
        "unknown_device": 70,
        "oversized_frame": 100
      },
      "lock_rejected_breakdown": {
        "replay_rejected": 20,
        "bad_gcm_tag": 20,
        "bad_command_auth": 41
      },
      "cloud_rejected_handshakes": [
        "bad_gw_mldsa_sig"
      ],
      "replies_to_bad_frames": 0,
      "local_frame_bytes_min": 31,
      "local_frame_bytes_max": 52,
      "max_local_frame_bytes": 79,
      "downlink_command_frame_bytes": 50,
      "upstream_handshake_crypto_bytes": 7176,
      "upstream_handshake_ms": 63.42,
      "finished_bytes": 32,
      "localhost_relay_median_ms": 0.113,
      "localhost_relay_note": "同一台電腦內部的轉送時間",
      "proxy_state_entries": 4,
      "lock_flash_writes": 2,
      "gateway_flash_writes": 5,
      "counter_block": 100
    },
    "tests": [
      {
        "name": "T1 竄改閘道的 ML-DSA-44 簽章",
        "passed": true,
        "detail": "雲端驗章失敗，拒絕交握"
      },
      {
        "name": "T2 閘道和雲端的混合式後量子交握",
        "passed": true,
        "detail": "耗時 63.42 ms，金鑰和簽章共 7,176 B；雙方都簽整段交握，最後用 Finished 確認同一把工作金鑰"
      },
      {
        "name": "T3 三台裝置各送 20 筆資料，經閘道送到雲端",
        "passed": true,
        "detail": "60/60 送到雲端；雲端回給閘道的確認有加密和驗證，閘道再回裝置一個有驗證的確認；往上一筆 44 B，一個訊框（不切片）"
      },
      {
        "name": "T4 重送側錄到的訊框",
        "passed": true,
        "detail": "20/20 擋下（計數器沒有變大）"
      },
      {
        "name": "T5 竄改密文",
        "passed": true,
        "detail": "20/20 擋下（驗證標籤不對）"
      },
      {
        "name": "T6 冒用沒有註冊的裝置",
        "passed": true,
        "detail": "20/20 擋下"
      },
      {
        "name": "T7 用門鎖的金鑰偽造電表",
        "passed": true,
        "detail": "20/20 擋下：每台一把金鑰，一台被讀出來不會牽連別台"
      },
      {
        "name": "T8 不合格訊框洪水（閘道不留狀態）",
        "passed": true,
        "detail": "200 個 40～120 B 的假訊框全部擋下（100 個超過一個訊框的大小），閘道的狀態沒有改變，也沒有回應任何一個；之後門鎖 20/20 正常送達"
      },
      {
        "name": "T9 開門指令被重送、竄改或重新包裝",
        "passed": true,
        "detail": "正常的指令開門 1 次；同一個訊框重送 20/20（計數器擋）、竄改 20/20（驗證標籤擋）、閘道拿用過的授權換新的計數器重新包 20/20（挑戰值已經換掉，授權擋）都沒開門（往下的訊框 50 B）"
      },
      {
        "name": "T10 門鎖重開機後不重用 nonce",
        "passed": true,
        "detail": "修正前（計數器只放在記憶體的 104 號）：重開機後第一筆的計數器又是 1，nonce 和重開機前第一筆一模一樣，閘道當成重放擋下（門鎖等於斷線）。修正後（101 號，預留區間）：重開機後從快閃記憶體記下的上限 100 往後數，5/5 送達，沒有一個計數器重複；到目前寫了 2 次快閃記憶體"
      },
      {
        "name": "T11 閘道沒有指令金鑰，做不出開門指令",
        "passed": true,
        "detail": "閘道亂填的授權 20/20、替別台門鎖算的授權 1/1 都被門鎖擋下：授權綁了門鎖編號和挑戰值"
      },
      {
        "name": "T12 閘道重開機後不重用 nonce、也不收舊訊框",
        "passed": true,
        "detail": "重開機前往下最後用到 93，重開機後從存下的上限往後數（第一個是 101），門鎖 5/5 收到確認；重開機以前錄下的訊框重送 20/20 擋下"
      }
    ]
  },
  "risks": {
    "cvss": {
      "reasm_dos": {
        "exploitability": 2.07,
        "isc": 0.56,
        "impact": 3.6,
        "base": 5.7,
        "severity": "中",
        "vector": "CVSS:3.0/AV:A/AC:L/PR:L/UI:N/S:U/C:N/I:N/A:H",
        "threat": "門鎖切片時，重組槽被佔位或片段被重複（攻擊者在無線範圍內、拿得到全網共用的鏈路層金鑰）",
        "why": "AV:A 要在無線範圍內；PR:L 要先拿到網路金鑰；A:H 交握一直失敗，門鎖連不上雲端"
      },
      "hndl": {
        "exploitability": 2.22,
        "isc": 0.56,
        "impact": 3.6,
        "base": 5.9,
        "severity": "中",
        "vector": "CVSS:3.0/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N",
        "threat": "先存後解：外網用古典公鑰交換金鑰，今天被錄下來，以後被解開",
        "why": "AV:N 在網路上錄得到；AC:H 要等能破解的量子電腦；C:H 錄下的資料全部解得開"
      },
      "forgery": {
        "exploitability": 2.22,
        "isc": 0.8064,
        "impact": 5.18,
        "base": 7.4,
        "severity": "高",
        "vector": "CVSS:3.0/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:N",
        "threat": "量子電腦出現後偽造 ECC 簽章，冒充雲端送開門指令",
        "why": "AC:H 要等量子電腦；I:H 指令可以偽造；C:H 冒充以後讀得到資料"
      },
      "counter_reset": {
        "exploitability": 1.18,
        "isc": 0.7323,
        "impact": 4.7,
        "base": 5.9,
        "severity": "中",
        "vector": "CVSS:3.0/AV:A/AC:H/PR:L/UI:N/S:U/C:L/I:H/A:L",
        "threat": "原型原本的弱點：門鎖或閘道重開機後計數器歸零，同一把金鑰下 nonce 重複（5.2 節）",
        "why": "AV:A 在無線範圍內側錄；AC:H 要剛好遇到重開機；PR:L 要先拿到網路金鑰才看得到裡面的訊框；I:H 拿到驗證用的雜湊金鑰以後可以偽造訊框；C:L 露出兩筆明文的關係；A:L 重開機以後有一段時間資料送不出去"
      },
      "gw_compromise": {
        "exploitability": 1.31,
        "isc": 0.9148,
        "impact": 6.05,
        "base": 8.0,
        "severity": "高",
        "vector": "CVSS:3.0/AV:N/AC:H/PR:H/UI:N/S:C/C:H/I:H/A:H",
        "threat": "新增：閘道被入侵（拿到閘道或雲端的管理權限）",
        "why": "AV:N 閘道會處理外網來的資料（雲端的回應、往下的指令、韌體更新）；AC:H 要先突破雙向驗證的後量子連線；PR:H 要有閘道或雲端的管理權限；S:C 受影響的是門鎖和門禁；C:H、I:H 閘道解得開、也做得出每一台門鎖的資料；A:H 可以把流量全部丟掉。HSM 和安全開機在環境分數裡反映"
      },
      "gw_remote": {
        "exploitability": 2.22,
        "isc": 0.9148,
        "impact": 6.05,
        "base": 9.0,
        "severity": "緊急",
        "vector": "CVSS:3.0/AV:N/AC:H/PR:N/UI:N/S:C/C:H/I:H/A:H",
        "threat": "對照：閘道有不用登入的遠端漏洞",
        "why": "PR:N 不用任何權限；閘道處理外網資料的程式有漏洞時會是這種情況，所以那段程式要先驗章、再解析"
      }
    },
    "removed_after_proxy": [
      {
        "threat": "重組槽佔位、片段重複",
        "why": "門鎖一筆資料一個訊框，不切片，門鎖的韌體不放 6LoWPAN 重組"
      },
      {
        "threat": "先存後解、偽造簽章",
        "why": "外網改用 X25519＋ML-KEM-768 混合交換金鑰、ML-DSA-44 簽章；門鎖到閘道用現場寫入的 AES-256 金鑰"
      },
      {
        "threat": "計數器重開機歸零",
        "why": "門鎖的計數器用預留區間寫進快閃記憶體（T10），閘道的計數器也存起來（T12）"
      }
    ],
    "dread": {
      "reasm_dos": {
        "damage": 6,
        "reproducibility": 7,
        "exploitability": 5,
        "affected_users": 6,
        "discoverability": 7,
        "total": 31,
        "level": "高"
      },
      "gw_compromise": {
        "damage": 9,
        "reproducibility": 3,
        "exploitability": 3,
        "affected_users": 6,
        "discoverability": 5,
        "total": 26,
        "level": "高"
      },
      "why": {
        "reasm": "損害 6：門鎖連不上雲端，現場還能操作；重現 7：攻擊方法 2013 年已經公開；利用 5：要先拿到網路金鑰；影響 6：同一個網路裡會切片的裝置；發現 7：論文和程式碼都找得到",
        "gw": "損害 9：全家的門鎖資料和指令都經過閘道；重現 3、利用 3：要突破閘道的防護；影響 6：一戶（一台閘道管整棟大樓時更多，5.5 節）；發現 5：閘道型號公開"
      }
    },
    "scale_note": "CVSS 3.0：0.1～3.9 低、4.0～6.9 中、7.0～8.9 高、9.0～10 緊急；DREAD（W11 講義）：0～10 低、11～25 中、26～50 高"
  }
};
