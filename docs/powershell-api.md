# Try the CareerConnect API in PowerShell

Start the API and open a new PowerShell terminal. This example creates a fictional candidate with a unique address on each run.

```powershell
$base = 'http://127.0.0.1:8000'
$email = 'demo-' + [guid]::NewGuid().ToString('N') + '@example.com'
$password = 'ExampleOnly9!'
$registration = @{ name = 'Demo Candidate'; email = $email; password = $password; role = 'candidate' }
Invoke-RestMethod -Method Post -Uri "$base/register" -ContentType 'application/json' -Body ($registration | ConvertTo-Json)

$credentials = @{ email = $email; password = $password }
$login = Invoke-RestMethod -Method Post -Uri "$base/login" -ContentType 'application/json' -Body ($credentials | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri "$base/me" -Headers $headers
```

The profile response should show `Demo Candidate` and the `candidate` role. Keep the token in the terminal variable.

## Save skills and see recommendations

```powershell
$skills = @{ skills = 'Python, SQL' } | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "$base/me/skills" -Headers $headers -ContentType 'application/json' -Body $skills
Invoke-RestMethod -Uri "$base/recommendations" -Headers $headers
```

Recommendations are empty until a recruiter publishes a job. If a protected call returns HTTP 401, run the login and header assignments again. HTTP 403 means the signed-in account lacks the required role.
