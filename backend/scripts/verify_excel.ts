
import * as XLSX from 'xlsx';
import { stripVTControlCharacters } from 'util';

console.log('Verifying XLSX installation and parsing logic...');

try {
    // 1. Create a dummy workbook
    const wb = XLSX.utils.book_new();
    const data = [
        { name: 'Alice', age: 30, city: 'New York' },
        { name: 'Bob', age: 25, city: 'Los Angeles' },
        { name: 'Charlie', age: 35, city: 'Chicago' }
    ];
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, 'TestSheet');

    // 2. Write to buffer (simulating file upload)
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    console.log(`Created XLSX buffer of size: ${buffer.length} bytes`);

    // 3. Read back (simulating UploadsService logic)
    const readWb = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = readWb.SheetNames[0];
    const sheet = readWb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    // 4. Verify data
    console.log('Parsed rows:', rows);

    if (rows.length === 3 && (rows[0] as any).name === 'Alice') {
        console.log('✅ XLSX verification SUCCESS!');
    } else {
        console.error('❌ XLSX verification FAILED: Data mismatch');
        process.exit(1);
    }

} catch (error) {
    console.error('❌ XLSX verification FAILED with error:', error);
    process.exit(1);
}
