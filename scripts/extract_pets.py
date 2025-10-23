import argparse
import json
from pathlib import Path
from typing import Dict, Iterable, List, Tuple

import openpyxl


STAGE_NAME_MAP = {
    "G1": "Genius 1",
    "G2": "Genius 2",
    "G3": "Genius 3",
    "S1": "Supreme 1",
    "S2": "Supreme 2",
    "S3": "Supreme 3",
    "PERFECT": "Ultimate",
}

STAT_NAME_MAP = {
    "HP": "HP",
    "MANA": "MP",
    "STR": "STR",
    "CON": "CONS",
    "INT": "INT",
    "ESP": "SPRT",
    "DEX": "DEX",
}

STAGE_CODES = tuple(STAGE_NAME_MAP.keys())


def _clean_segment(values: Iterable) -> List[int]:
    cleaned: List[int] = []
    for value in values:
        if value is None or value == "":
            continue
        if isinstance(value, (int, float)):
            cleaned.append(int(value))
    return cleaned


def _split_by_stage(
    values: List, stage_ranges: List[Tuple[str, int, int]]
) -> Dict[str, List[int]]:
    sliced: Dict[str, List[int]] = {}
    for stage_code, start, end in stage_ranges:
        segment = values[start:end] if end is not None else values[start:]
        sliced[STAGE_NAME_MAP[stage_code]] = _clean_segment(segment)
    return sliced


def extract_pet_data(sheet) -> Dict[str, Dict]:
    dataset: Dict[str, Dict] = {}
    rows = sheet.iter_rows(values_only=True)

    for row in rows:
        name_cell = row[1] if len(row) > 1 else None
        if not isinstance(name_cell, str):
            continue
        name = name_cell.strip()
        if not name or name.upper().startswith("PETS"):
            continue

        stage_positions: List[Tuple[str, int]] = []
        for idx, cell in enumerate(row):
            if isinstance(cell, str):
                token = cell.strip().upper()
                if token in STAGE_NAME_MAP:
                    stage_positions.append((token, idx))

        if not stage_positions:
            continue

        stage_positions.sort(key=lambda item: item[1])
        data_start_idx = stage_positions[0][1]

        stage_ranges: List[Tuple[str, int, int]] = []
        for index, (stage_code, start_idx) in enumerate(stage_positions):
            next_start = (
                stage_positions[index + 1][1]
                if index + 1 < len(stage_positions)
                else None
            )
            start_offset = start_idx - data_start_idx
            end_offset = (
                next_start - data_start_idx if next_start is not None else None
            )
            stage_ranges.append((stage_code, start_offset, end_offset))

        stats_payload: Dict[str, Dict[str, List[int]]] = {}
        total_payload: Dict[str, List[int]] = {}

        total_row = None
        while True:
            try:
                stat_row = next(rows)
            except StopIteration:
                stat_row = None
            if stat_row is None:
                break
            label_cell = stat_row[3] if len(stat_row) > 3 else None
            if isinstance(label_cell, str) and label_cell.strip().upper() == "TOTAL":
                total_row = stat_row
                break

            if not isinstance(label_cell, str):
                continue
            stat_token = label_cell.strip().upper()
            if stat_token not in STAT_NAME_MAP:
                continue

            values = list(stat_row[data_start_idx:])
            stats_payload[STAT_NAME_MAP[stat_token]] = _split_by_stage(
                values, stage_ranges
            )

        if total_row is not None:
            total_values = list(total_row[data_start_idx:])
            total_payload = _split_by_stage(total_values, stage_ranges)

        if stats_payload:
            dataset[name] = {"stats": stats_payload, "total": total_payload}

    return dataset


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Extract pet fusion data from BM.xlsx into JSON."
    )
    parser.add_argument(
        "workbook",
        type=Path,
        help="Path to the BM.xlsx workbook containing the PETS sheet.",
    )
    parser.add_argument(
        "output",
        type=Path,
        help="Destination path for the generated JSON payload.",
    )
    parser.add_argument(
        "--js-output",
        type=Path,
        default=None,
        help="Optional path for generating a window.PET_DATA JavaScript bundle.",
    )
    args = parser.parse_args()

    wb = openpyxl.load_workbook(args.workbook, data_only=True, read_only=True)
    if "PETS" not in wb.sheetnames:
        parser.error("The workbook does not contain a 'PETS' sheet.")
    sheet = wb["PETS"]

    dataset = extract_pet_data(sheet)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", encoding="utf-8") as handle:
        json.dump(dataset, handle, ensure_ascii=False, separators=(",", ":"))

    if args.js_output:
        args.js_output.parent.mkdir(parents=True, exist_ok=True)
        with args.js_output.open("w", encoding="utf-8") as handle:
            handle.write("window.PET_DATA = ")
            json.dump(dataset, handle, ensure_ascii=False, separators=(",", ":"))
            handle.write(";\n")

    message = f"Processed {len(dataset)} pets into {args.output}"
    if args.js_output:
        message += f" and {args.js_output}"
    print(message)


if __name__ == "__main__":
    main()
