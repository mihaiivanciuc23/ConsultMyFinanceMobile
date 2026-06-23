
$path = "C:\Users\Lenovo\Downloads\Instrumentar v.10.8 (1).xls"
$outFile = "C:\Users\Lenovo\Desktop\GoalFlow\GoalFlow app\excel_dump.txt"

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $wb = $excel.Workbooks.Open($path)
    
    $out = @()
    
    foreach ($sheet in $wb.Sheets) {
        $out += "================ SHEET: $($sheet.Name) ================"
        
        # Read first 50 rows and 15 columns
        for ($r = 1; $r -le 50; $r++) {
            $rowStr = "R$r : "
            $hasData = $false
            for ($c = 1; $c -le 15; $c++) {
                $cell = $sheet.Cells.Item($r, $c)
                $val = $cell.Text
                if ($val -and $val.Trim().Length -gt 0) {
                    $rowStr += "[$val] "
                    $hasData = $true
                } else {
                    $rowStr += "[ ] "
                }
            }
            if ($hasData) {
                $out += $rowStr
            }
        }
        $out += ""
    }
    
    $out | Out-File -FilePath $outFile -Encoding UTF8
    
    $wb.Close($false)
    $excel.Quit()
} catch {
    "Error: $_" | Out-File -FilePath $outFile -Encoding UTF8
} finally {
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
}
