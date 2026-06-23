
$path = "C:\Users\Lenovo\Downloads\Instrumentar v.10.8 (1).xls"
$keywords = @("comision", "impozit", "administrare", "rata", "dobanda", "inflatie")

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$wb = $excel.Workbooks.Open($path)

foreach ($sheet in $wb.Sheets) {
    Write-Output "--- Sheet: $($sheet.Name) ---"
    $usedRange = $sheet.UsedRange
    foreach ($row in $usedRange.Rows) {
        foreach ($cell in $row.Cells) {
            $text = $cell.Text
            if ($text) {
                foreach ($k in $keywords) {
                    if ($text -match $k) {
                        # Print the cell address, value, and the value of the cell to the right
                        $valRight = $cell.Offset(0, 1).Text
                        Write-Output "Found '$k' at $($cell.Address): [$text] -> Value: [$valRight]"
                    }
                }
            }
        }
    }
}

$wb.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
