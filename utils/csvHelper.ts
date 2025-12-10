import { csvParse } from 'd3-dsv';
import { DataRow } from '../types';

export const parseCSV = (csvText: string): DataRow[] => {
  try {
    const data = csvParse(csvText, (d) => {
      const parsedRow: any = {};
      for (const key in d) {
        const value = d[key];
        if (value === null || value === undefined || value.trim() === '') {
           parsedRow[key] = null;
        } else {
           // Attempt to parse as number
           const num = parseFloat(value);
           // Check if it's a valid finite number. 
           // Note: This treats "2023" as a number, which is technically correct but might be categorical (Year).
           // The detectColumnTypes function will help handle the distinction contextually if needed,
           // but broadly we want to store numbers as numbers.
           parsedRow[key] = (typeof num === 'number' && isFinite(num)) ? num : value;
        }
      }
      return parsedRow;
    });
    return data;
  } catch (error) {
    console.error("Error parsing CSV:", error);
    return [];
  }
};

export const detectColumnTypes = (data: DataRow[]): Record<string, string> => {
  if (data.length === 0) return {};
  const headers = Object.keys(data[0]);
  const types: Record<string, string> = {};

  headers.forEach(key => {
    // Filter out null/empty values to check actual data content
    const validValues = data
      .map(row => row[key])
      .filter(v => v !== null && v !== undefined && v !== "");
      
    if (validValues.length === 0) {
      types[key] = "string"; // Default to string if empty
      return;
    }

    // Heuristic: if >90% of non-null values are numbers, treat column as number.
    // This allows for dirty data (e.g. one "N/A" in a column of prices).
    const numberCount = validValues.filter(v => typeof v === 'number').length;
    const isNumberCol = (numberCount / validValues.length) > 0.9; 
    
    types[key] = isNumberCol ? "number" : "string";
  });
  
  return types;
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
