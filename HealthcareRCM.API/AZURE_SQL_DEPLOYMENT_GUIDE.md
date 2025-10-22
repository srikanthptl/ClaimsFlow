# Azure SQL Deployment Guide for Healthcare RCM

This guide walks you through deploying the Healthcare RCM application with Azure SQL Database using the DACPAC approach.

## 📋 Prerequisites

- Azure Subscription
- Visual Studio 2022 or MSBuild
- SQL Server Management Studio (SSMS) - optional
- Azure CLI or Azure Portal access
- SQL Server Data Tools (SSDT)

## 🏗️ Architecture Overview

```
┌─────────────────────┐
│   React Frontend    │
│   (Port 5000)       │
└──────────┬──────────┘
           │
           │ HTTPS/API Calls
           ▼
┌─────────────────────┐
│   .NET 8.0 API      │
│   (App Service)     │
└──────────┬──────────┘
           │
           │ SQL Connection
           ▼
┌─────────────────────┐
│  Azure SQL Database │
│  (DACPAC Deployed)  │
└─────────────────────┘
```

## 🗄️ Step 1: Create Azure SQL Database

### Option A: Azure Portal

1. Navigate to [Azure Portal](https://portal.azure.com)
2. Click **Create a resource** → **Databases** → **SQL Database**
3. Configure the database:
   - **Subscription**: Your Azure subscription
   - **Resource Group**: Create new or use existing
   - **Database Name**: `HealthcareRCM`
   - **Server**: Create new or select existing
     - Server name: `healthcarercm-sql-server` (must be globally unique)
     - Location: Choose your region (e.g., East US)
     - Authentication: SQL Authentication
     - Admin username: `sqladmin`
     - Admin password: Strong password (save this!)
   - **Compute + storage**: Basic or Standard (scale as needed)
   - **Backup storage redundancy**: Locally-redundant (or geo-redundant for production)

4. Click **Review + create** → **Create**
5. Wait for deployment to complete (~5 minutes)

### Option B: Azure CLI

```bash
# Login to Azure
az login

# Create resource group
az group create \
  --name HealthcareRCM-RG \
  --location eastus

# Create SQL Server
az sql server create \
  --name healthcarercm-sql-server \
  --resource-group HealthcareRCM-RG \
  --location eastus \
  --admin-user sqladmin \
  --admin-password 'YourStrong@Password123'

# Create SQL Database
az sql db create \
  --resource-group HealthcareRCM-RG \
  --server healthcarercm-sql-server \
  --name HealthcareRCM \
  --service-objective S0 \
  --backup-storage-redundancy Local

# Configure firewall (allow Azure services)
az sql server firewall-rule create \
  --resource-group HealthcareRCM-RG \
  --server healthcarercm-sql-server \
  --name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# Add your IP for management access
MY_IP=$(curl -s https://ifconfig.me)
az sql server firewall-rule create \
  --resource-group HealthcareRCM-RG \
  --server healthcarercm-sql-server \
  --name AllowMyIP \
  --start-ip-address $MY_IP \
  --end-ip-address $MY_IP
```

## 📦 Step 2: Build the DACPAC

### Using PowerShell Script

```powershell
cd HealthcareRCM.API/HealthcareRCM.Database
.\Build-DACPAC.ps1 -Configuration Release
```

### Using MSBuild Directly

```bash
cd HealthcareRCM.API/HealthcareRCM.Database
msbuild HealthcareRCM.Database.sqlproj /p:Configuration=Release
```

The DACPAC file will be created at:
```
HealthcareRCM.API/HealthcareRCM.Database/bin/Release/HealthcareRCM.Database.dacpac
```

## 🚀 Step 3: Deploy DACPAC to Azure SQL

### Option A: Using SqlPackage CLI

1. Install SqlPackage (if not installed):
   ```bash
   dotnet tool install -g microsoft.sqlpackage
   ```

2. Deploy the DACPAC:
   ```bash
   sqlpackage /Action:Publish \
     /SourceFile:"bin/Release/HealthcareRCM.Database.dacpac" \
     /TargetServerName:"healthcarercm-sql-server.database.windows.net" \
     /TargetDatabaseName:"HealthcareRCM" \
     /TargetUser:"sqladmin" \
     /TargetPassword:"YourStrong@Password123" \
     /TargetEncryptConnection:True
   ```

### Option B: Using Visual Studio

1. Open the solution in Visual Studio 2022
2. Right-click on `HealthcareRCM.Database` project
3. Select **Publish...**
4. Click **Edit** to configure connection:
   - Server name: `healthcarercm-sql-server.database.windows.net`
   - Authentication: SQL Server Authentication
   - Username: `sqladmin`
   - Password: Your password
   - Database name: `HealthcareRCM`
   - Encrypt connection: Yes
5. Click **Test Connection** to verify
6. Click **Publish**

### Option C: Using SSMS

1. Open SQL Server Management Studio
2. Connect to Azure SQL:
   - Server: `healthcarercm-sql-server.database.windows.net`
   - Authentication: SQL Server Authentication
   - Login: `sqladmin`
   - Password: Your password
3. Right-click on **Databases** → **Deploy Data-tier Application...**
4. Select the DACPAC file
5. Follow the wizard to complete deployment

## 🔗 Step 4: Configure Connection String

### Get Connection String from Azure Portal

1. Navigate to your SQL Database in Azure Portal
2. Click **Connection strings** in the left menu
3. Copy the **ADO.NET** connection string
4. Replace `{your_password}` with your actual password

Example connection string:
```
Server=tcp:healthcarercm-sql-server.database.windows.net,1433;Initial Catalog=HealthcareRCM;Persist Security Info=False;User ID=sqladmin;Password=YourStrong@Password123;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;
```

### Update appsettings.json

```json
{
  "ConnectionStrings": {
    "AzureSqlConnection": "Server=tcp:healthcarercm-sql-server.database.windows.net,1433;Initial Catalog=HealthcareRCM;Persist Security Info=False;User ID=sqladmin;Password=YourStrong@Password123;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
  }
}
```

### Using Azure Key Vault (Recommended for Production)

1. Create Azure Key Vault:
   ```bash
   az keyvault create \
     --name healthcarercm-kv \
     --resource-group HealthcareRCM-RG \
     --location eastus
   ```

2. Store connection string:
   ```bash
   az keyvault secret set \
     --vault-name healthcarercm-kv \
     --name "SqlConnectionString" \
     --value "Server=tcp:..."
   ```

3. Update `Program.cs`:
   ```csharp
   var keyVaultName = builder.Configuration["KeyVaultName"];
   builder.Configuration.AddAzureKeyVault(
       new Uri($"https://{keyVaultName}.vault.azure.net/"),
       new DefaultAzureCredential());
   ```

## ✅ Step 5: Verify Deployment

### Using SSMS

```sql
-- Check tables
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- Check stored procedures
SELECT ROUTINE_NAME 
FROM INFORMATION_SCHEMA.ROUTINES 
WHERE ROUTINE_TYPE = 'PROCEDURE'
ORDER BY ROUTINE_NAME;

-- Verify data seeding
SELECT * FROM Users;
SELECT * FROM Claims;

-- Test stored procedure
EXEC usp_GetDashboardStats;
```

### Using Azure Portal Query Editor

1. Navigate to your SQL Database
2. Click **Query editor** in the left menu
3. Login with SQL authentication
4. Run verification queries above

## 🌐 Step 6: Deploy .NET API to Azure App Service

### Create App Service

```bash
# Create App Service Plan
az appservice plan create \
  --name HealthcareRCM-Plan \
  --resource-group HealthcareRCM-RG \
  --sku B1 \
  --is-linux

# Create Web App
az webapp create \
  --name healthcarercm-api \
  --resource-group HealthcareRCM-RG \
  --plan HealthcareRCM-Plan \
  --runtime "DOTNET|8.0"

# Configure connection string as environment variable
az webapp config connection-string set \
  --name healthcarercm-api \
  --resource-group HealthcareRCM-RG \
  --connection-string-type SQLAzure \
  --settings AzureSqlConnection="Server=tcp:healthcarercm-sql-server.database.windows.net,1433;Initial Catalog=HealthcareRCM;User ID=sqladmin;Password=YourStrong@Password123;Encrypt=True;"
```

### Deploy API

```bash
cd HealthcareRCM.API/HealthcareRCM.API

# Publish the app
dotnet publish -c Release -o ./publish

# Zip the published files
cd publish
zip -r ../app.zip .

# Deploy to App Service
az webapp deployment source config-zip \
  --name healthcarercm-api \
  --resource-group HealthcareRCM-RG \
  --src ../app.zip
```

## 🔐 Step 7: Configure Managed Identity (Recommended)

### Enable Managed Identity

```bash
# Enable system-assigned managed identity
az webapp identity assign \
  --name healthcarercm-api \
  --resource-group HealthcareRCM-RG

# Get the identity principal ID
PRINCIPAL_ID=$(az webapp identity show \
  --name healthcarercm-api \
  --resource-group HealthcareRCM-RG \
  --query principalId -o tsv)

# Grant SQL access
az sql server ad-admin create \
  --resource-group HealthcareRCM-RG \
  --server-name healthcarercm-sql-server \
  --display-name healthcarercm-api \
  --object-id $PRINCIPAL_ID
```

### Update Connection String for Managed Identity

```json
{
  "ConnectionStrings": {
    "AzureSqlConnection": "Server=tcp:healthcarercm-sql-server.database.windows.net,1433;Initial Catalog=HealthcareRCM;Authentication=Active Directory Managed Identity;Encrypt=True;"
  }
}
```

## 🔄 Step 8: Set Up Azure DevOps CI/CD

### Create `azure-pipelines.yml`

```yaml
trigger:
  branches:
    include:
    - main

pool:
  vmImage: 'windows-latest'

variables:
  buildConfiguration: 'Release'
  sqlServerName: 'healthcarercm-sql-server.database.windows.net'
  databaseName: 'HealthcareRCM'

stages:
- stage: BuildDACPAC
  jobs:
  - job: BuildDatabase
    steps:
    - task: VSBuild@1
      displayName: 'Build DACPAC'
      inputs:
        solution: 'HealthcareRCM.API/HealthcareRCM.Database/HealthcareRCM.Database.sqlproj'
        configuration: '$(buildConfiguration)'
    
    - task: CopyFiles@2
      displayName: 'Copy DACPAC'
      inputs:
        SourceFolder: 'HealthcareRCM.API/HealthcareRCM.Database/bin/$(buildConfiguration)'
        Contents: '**/*.dacpac'
        TargetFolder: '$(Build.ArtifactStagingDirectory)/dacpac'
    
    - task: PublishBuildArtifacts@1
      inputs:
        PathtoPublish: '$(Build.ArtifactStagingDirectory)/dacpac'
        ArtifactName: 'dacpac'

- stage: BuildAPI
  jobs:
  - job: BuildDotNet
    steps:
    - task: DotNetCoreCLI@2
      displayName: 'Restore packages'
      inputs:
        command: 'restore'
        projects: 'HealthcareRCM.API/**/*.csproj'
    
    - task: DotNetCoreCLI@2
      displayName: 'Build API'
      inputs:
        command: 'build'
        projects: 'HealthcareRCM.API/**/*.csproj'
        arguments: '--configuration $(buildConfiguration)'
    
    - task: DotNetCoreCLI@2
      displayName: 'Publish API'
      inputs:
        command: 'publish'
        projects: 'HealthcareRCM.API/HealthcareRCM.API/HealthcareRCM.API.csproj'
        arguments: '--configuration $(buildConfiguration) --output $(Build.ArtifactStagingDirectory)/api'
    
    - task: PublishBuildArtifacts@1
      inputs:
        PathtoPublish: '$(Build.ArtifactStagingDirectory)/api'
        ArtifactName: 'api'

- stage: Deploy
  dependsOn: 
  - BuildDACPAC
  - BuildAPI
  jobs:
  - deployment: DeployDatabase
    environment: 'Production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: DownloadBuildArtifacts@0
            inputs:
              artifactName: 'dacpac'
          
          - task: SqlAzureDacpacDeployment@1
            displayName: 'Deploy DACPAC'
            inputs:
              azureSubscription: '$(AzureSubscription)'
              ServerName: '$(sqlServerName)'
              DatabaseName: '$(databaseName)'
              SqlUsername: '$(SqlAdminUser)'
              SqlPassword: '$(SqlAdminPassword)'
              DacpacFile: '$(System.ArtifactsDirectory)/dacpac/HealthcareRCM.Database.dacpac'
  
  - deployment: DeployAPI
    dependsOn: DeployDatabase
    environment: 'Production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: DownloadBuildArtifacts@0
            inputs:
              artifactName: 'api'
          
          - task: AzureWebApp@1
            displayName: 'Deploy API to App Service'
            inputs:
              azureSubscription: '$(AzureSubscription)'
              appName: 'healthcarercm-api'
              package: '$(System.ArtifactsDirectory)/api'
```

## 📊 Monitoring and Maintenance

### Enable Azure SQL Insights

1. Navigate to your SQL Database in Azure Portal
2. Click **Intelligent Performance** → **Query Performance Insight**
3. Review slow queries and optimize

### Set Up Alerts

```bash
# Create alert for high DTU usage
az monitor metrics alert create \
  --name HighDTU \
  --resource-group HealthcareRCM-RG \
  --scopes "/subscriptions/{subscription-id}/resourceGroups/HealthcareRCM-RG/providers/Microsoft.Sql/servers/healthcarercm-sql-server/databases/HealthcareRCM" \
  --condition "avg dtu_consumption_percent > 80" \
  --window-size 5m \
  --evaluation-frequency 1m
```

### Backup Strategy

- Azure SQL automatically backs up databases
- Point-in-time restore available for 7-35 days
- Long-term retention can be configured for compliance

## 🛠️ Troubleshooting

### Connection Issues

1. **Firewall Rules**: Ensure your IP is whitelisted
   ```bash
   az sql server firewall-rule list \
     --resource-group HealthcareRCM-RG \
     --server healthcarercm-sql-server
   ```

2. **Connection String**: Verify format and credentials

3. **SSL/TLS**: Ensure `Encrypt=True` in connection string

### Deployment Failures

1. Check DACPAC build log for errors
2. Verify SQL Server version compatibility
3. Review pre/post-deployment script execution logs

### Performance Issues

1. Review Query Performance Insight
2. Check DTU/vCore utilization
3. Consider adding indexes or scaling up tier

## 📚 Additional Resources

- [Azure SQL Documentation](https://docs.microsoft.com/azure/azure-sql/)
- [DACPAC Deployment Guide](https://docs.microsoft.com/sql/relational-databases/data-tier-applications/)
- [Azure DevOps Pipeline](https://docs.microsoft.com/azure/devops/pipelines/)
- [Managed Identity for Azure SQL](https://docs.microsoft.com/azure/app-service/app-service-web-tutorial-connect-msi)

---

**Created**: October 2025  
**Version**: 1.0  
**Maintained by**: Healthcare RCM Development Team
