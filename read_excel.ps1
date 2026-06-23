
$path = "C:\Users\Lenovo\Downloads\Instrumentar v.10.8 (1).xls"
try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $wb = $excel.Workbooks.Open($path)
    
    Write-Output "--- Sheets Found ---"
    foreach ($sheet in $wb.Sheets) {
        Write-Output "Sheet: $($sheet.Name)"
    }
    
    $wb.Close($false)
    $excel.Quit()
    
    # Release COM objects
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
} catch {
    Write-Error "Error reading excel: $_"
}
