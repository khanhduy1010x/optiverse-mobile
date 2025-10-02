import React, { useState } from 'react';
import { pick, isErrorWithCode, types } from '@react-native-documents/picker';
import * as XLSX from 'xlsx';

export const usePickFile = () => {
    const [file, setFile] = useState<any>(null);
    const [sheetData, setSheetData] = useState<string[][]>([[]]);

    const resetPickFile = () => {
        setFile(null);
        setSheetData([[]]);
    }

    const pickFile = async () => {
        try {
            const [pickResult] = await pick({
                mode: 'import',
                type: [types.xlsx, types.pdf],
            });
            setFile(pickResult);
            readExcelFile(pickResult.uri)
        } catch (err) {
            if (isErrorWithCode(err)) {
                console.log('User cancelled the picker');
            } else {
                console.error('Error picking file: ', err);
            }
        }
    };

    const readExcelFile = (fileUri: string) => {
        fetch(fileUri)
            .then(response => response.blob())
            .then(blob => {
                const reader = new FileReader();
                reader.onload = (e: any) => {
                    const data = e.target.result;
                    const workbook = XLSX.read(data, { type: 'binary' });
                    const sheet = workbook.Sheets[workbook.SheetNames[0]];
                    const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
                    setSheetData(sheetData.map((v) => {
                        const row: [] = JSON.parse(JSON.stringify(v));
                        return row;
                    }));
                };
                reader.readAsArrayBuffer(blob);
            })
            .catch(err => console.error('Error reading Excel file: ', err));
    };

    return {
        pickFile,
        resetPickFile,
        sheetData,
        file
    }
};
