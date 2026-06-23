
$path = "C:\Users\Lenovo\Downloads\Instrumentar v.10.8 (1).xls"
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$wb = $excel.Workbooks.Open($path)

function Read-Sheet($sheetName) {
    try {
        $sheet = $wb.Sheets.Item($sheetName)
        Write-Output "--- Content of Sheet: $sheetName ---"
        
        # Read first 20 rows and 10 columns
        for ($r = 1; $r -le 20; $r++) {
            $rowStr = ""
            for ($c = 1; $c -le 10; $c++) {
                $cell = $sheet.Cells.Item($r, $c)
                $val = $cell.Text
                if ($val) {
                    $rowStr += "[$val] "
                }
            }
            if ($rowStr.Trim().Length -gt 0) {
                Write-Output "Row $r : $rowStr"
            }
        }
    } catch {
        Write-Output "Could not read sheet $sheetName : $_"
    }
}

Read-Sheet "Credit"
Read-Sheet "Plan acumulare"
Read-Sheet "Termen Scurt"

$wb.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
