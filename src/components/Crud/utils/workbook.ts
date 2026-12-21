import { downloadFile } from "@/utils/download";
import type { CellValue, Column, Worksheet } from "exceljs";

/**
 * 导入接口返回的有效行、无效行及错误摘要
 */
interface ImportSummary {
  validCount: number;
  invalidCount: number;
  messages: string[];
}

/**
 * 识别项目的 ExcelResult；无返回值的导入接口不需要适配
 */
export function readImportSummary(result: unknown): ImportSummary | undefined {
  if (!result || typeof result !== "object") return undefined;
  const validCount: unknown = Reflect.get(result, "validCount");
  const invalidCount: unknown = Reflect.get(result, "invalidCount");
  const messages: unknown = Reflect.get(result, "messageList");
  if (!Object.hasOwn(result, "validCount") && !Object.hasOwn(result, "invalidCount"))
    return undefined;
  if (
    typeof validCount !== "number" ||
    typeof invalidCount !== "number" ||
    !Number.isSafeInteger(validCount) ||
    !Number.isSafeInteger(invalidCount) ||
    validCount < 0 ||
    invalidCount < 0
  )
    throw new Error("导入接口返回的统计格式不正确");
  return {
    validCount,
    invalidCount,
    messages: Array.isArray(messages)
      ? messages.filter((value: unknown): value is string => typeof value === "string")
      : [],
  };
}

/**
 * 表头按列号映射，保留中间空列；重复表头和有数据的无标题列明确报错
 */
export function parseWorksheetRows(worksheet: Worksheet): Record<string, CellValue>[] {
  const headers = new Map<number, string>();
  const names = new Set<string>();
  worksheet.getRow(1).eachCell((cell, column) => {
    const name = cell.text.trim();
    if (!name) return;
    if (names.has(name)) throw new Error(`表头重复：${name}`);
    names.add(name);
    headers.set(column, name);
  });
  const rows: Record<string, CellValue>[] = [];
  worksheet.eachRow((row, index) => {
    if (index === 1) return;
    const data: Record<string, CellValue> = {};
    row.eachCell((cell, column) => {
      const name = headers.get(column);
      if (!name) throw new Error(`第 ${column} 列缺少表头`);
      data[name] = cell.value;
    });
    if (Object.keys(data).length) rows.push(data);
  });
  return rows;
}

/** 仅在用户实际导入或导出时加载 ExcelJS。 */
async function createWorkbook() {
  const { Workbook } = await import("exceljs");
  return new Workbook();
}

/** 按工作表顺序取首张表，删除过工作表的文件可能没有编号为 1 的表。 */
export async function readWorkbookRows(file: File) {
  const workbook = await createWorkbook();
  await workbook.xlsx.load(await file.arrayBuffer());
  const worksheet = workbook.worksheets[0];
  if (!worksheet) throw new Error("工作簿没有工作表");
  const rows = parseWorksheetRows(worksheet);
  if (!rows.length) throw new Error("未解析到数据");
  return rows;
}

/** 按传入的列顺序生成单工作表文件。 */
export async function downloadWorkbook(
  fileName: string,
  sheetName: string,
  columns: Partial<Column>[],
  rows: object[],
): Promise<void> {
  const workbook = await createWorkbook();
  const worksheet = workbook.addWorksheet(sheetName);
  worksheet.columns = columns;
  worksheet.addRows(rows);
  const data = await workbook.xlsx.writeBuffer();
  downloadFile({ data }, /\.xlsx$/i.test(fileName) ? fileName : fileName + ".xlsx");
}
