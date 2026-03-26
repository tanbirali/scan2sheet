"use server";
import { google } from "googleapis";

interface Row {
  id: string; // Patient ID
  name: string; // Patient Name
  episodeId: string; // Episode ID
}

interface SubmitResult {
  success: boolean;
  error?: string;
  addedCount?: number;
}

export async function submitToSheet(rows: Row[]): Promise<SubmitResult> {
  try {
    const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
    if (!privateKey) throw new Error("GOOGLE_SHEETS_PRIVATE_KEY is not set");

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
        private_key: privateKey.replace(/\\n/g, "\n"),
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.SPREADSHEET_ID;

    // 1. Get existing data (Checking Columns A through C)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "Sheet1!A:C",
    });

    const existingRows = response.data.values || [];

    // 2. Add Headers if the sheet is empty
    if (existingRows.length === 0) {
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: "Sheet1!A1",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [["Patient ID", "Patient Name", "Episode ID"]],
        },
      });
    }

    // 3. Duplicacy Check (Check if Patient ID in Column A already exists)
    const existingPatientIds = new Set(existingRows.map((row) => row[0]));

    const uniqueNewRows = rows.filter((row) => !existingPatientIds.has(row.id));

    if (uniqueNewRows.length === 0) {
      return { success: true, addedCount: 0 };
    }

    // 4. Map data for the 3-column format: [ID, Name, EpisodeID]
    const valuesToAppend = uniqueNewRows.map((row) => [
      row.id,
      row.name,
      row.episodeId,
    ]);

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Sheet1!A:C",
      valueInputOption: "USER_ENTERED",
      requestBody: { values: valuesToAppend },
    });

    return { success: true, addedCount: uniqueNewRows.length };
  } catch (error: any) {
    console.error("Sheets Sync Error:", error);
    return {
      success: false,
      error: error.message || "Failed to sync to Google Sheets",
    };
  }
}
