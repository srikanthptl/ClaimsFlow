# HealthcareRCM SQL Database Project

This is a SQL Server Database Project (SSDT) for the Healthcare RCM AR Follow-Up Engine. It generates a DACPAC file for automated deployments to Azure SQL Database via Azure DevOps.

## 📁 Project Structure

```
HealthcareRCM.Database/
├── Tables/
│   ├── Users.sql           - User accounts and authentication
│   ├── Claims.sql          - Healthcare insurance claims
│   └── Tickets.sql         - Support tickets and follow-ups
├── StoredProcedures/
│   ├── usp_GetDashboardStats.sql       - Overall statistics
│   ├── usp_GetAgingBreakdown.sql       - Claims by aging bucket
│   ├── usp_GetPayerBreakdown.sql       - Claims by payer
│   ├── usp_GetAgentWorkload.sql        - Agent workload distribution
│   ├── usp_AssignClaimsToAgent.sql     - Bulk claim assignment
│   └── usp_GetClaimsByAgingBucket.sql  - Filtered claim retrieval
├── Scripts/
│   └── PostDeployment/
│       └── Script.PostDeployment.sql   - Seed data (admin/agent users, sample claims)
└── HealthcareRCM.Database.sqlproj     - Project file
```

## 🗄️ Database Schema

### Tables

#### Users
- Stores user accounts (admins, managers, agents)
- BCrypt password hashing
- Role-based access control (Admin, Manager, Agent)
- Self-referencing CreatedBy foreign key

#### Claims
- Healthcare insurance claims data
- Aging bucket categorization (0-30, 31-60, 61-90, 91-120, 120+)
- Agent assignment
- Status tracking (Pending, In Progress, Submitted, Paid, Denied, On Hold)
- Priority levels (Low, Medium, High, Urgent)

#### Tickets
- Support tickets for claim follow-ups
- Ticket types (General, Appeal, Follow-up, Escalation, Research)
- Assignment tracking
- Time tracking (estimated/actual hours)
- Resolution tracking

### Stored Procedures

All stored procedures are optimized for reporting and bulk operations:

1. **usp_GetDashboardStats** - Returns overall claim statistics
2. **usp_GetAgingBreakdown** - Groups claims by aging bucket
3. **usp_GetPayerBreakdown** - Top payers by balance
4. **usp_GetAgentWorkload** - Agent performance metrics
5. **usp_AssignClaimsToAgent** - Bulk claim assignment with transaction support
6. **usp_GetClaimsByAgingBucket** - Paginated claim filtering

## 🔨 Building the DACPAC

### Using Visual Studio

1. Open the solution in Visual Studio 2022
2. Right-click on `HealthcareRCM.Database` project
3. Select **Build** or **Publish**
4. The DACPAC will be generated in `bin/Debug/` or `bin/Release/`

### Using Command Line (MSBuild)

```bash
# Navigate to the database project directory
cd HealthcareRCM.API/HealthcareRCM.Database

# Build in Release mode
msbuild HealthcareRCM.Database.sqlproj /p:Configuration=Release

# DACPAC location: bin/Release/HealthcareRCM.Database.dacpac
```

### Using .NET CLI

```bash
# Install Microsoft.Build.Sql.Templates (if not installed)
dotnet tool install -g microsoft.sqlpackage

# Build the project
dotnet build HealthcareRCM.Database.sqlproj -c Release
```

## 🚀 Deploying to Azure SQL

### Method 1: Using SqlPackage CLI

```bash
sqlpackage.exe /Action:Publish \
  /SourceFile:"bin/Release/HealthcareRCM.Database.dacpac" \
  /TargetServerName:"your-server.database.windows.net" \
  /TargetDatabaseName:"HealthcareRCM" \
  /TargetUser:"sqladmin" \
  /TargetPassword:"YourP@ssw0rd" \
  /TargetEncryptConnection:True
```

### Method 2: Azure DevOps Pipeline

Add this task to your `azure-pipelines.yml`:

```yaml
- task: SqlAzureDacpacDeployment@1
  displayName: 'Deploy DACPAC to Azure SQL'
  inputs:
    azureSubscription: 'Your-Azure-Subscription'
    AuthenticationType: 'server'
    ServerName: '$(SqlServerName).database.windows.net'
    DatabaseName: '$(DatabaseName)'
    SqlUsername: '$(SqlAdminUsername)'
    SqlPassword: '$(SqlAdminPassword)'
    deployType: 'DacpacTask'
    DeploymentAction: 'Publish'
    DacpacFile: '$(Build.ArtifactStagingDirectory)/HealthcareRCM.Database.dacpac'
    IpDetectionMethod: 'AutoDetect'
```

### Method 3: Azure Portal

1. Navigate to your Azure SQL Database
2. Select **Import** from the toolbar
3. Upload the `.dacpac` file
4. Follow the wizard to complete deployment

## 🔐 Connection Strings

### Local Development (SQL Server LocalDB)

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=HealthcareRCM;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

### Azure SQL Database

```json
"ConnectionStrings": {
  "AzureSqlConnection": "Server=tcp:your-server.database.windows.net,1433;Initial Catalog=HealthcareRCM;Persist Security Info=False;User ID=sqladmin;Password=YourP@ssw0rd;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;"
}
```

### Using Azure Key Vault (Recommended for Production)

```csharp
builder.Configuration.AddAzureKeyVault(
    new Uri($"https://{keyVaultName}.vault.azure.net/"),
    new DefaultAzureCredential());
```

## 📊 Post-Deployment Data

The post-deployment script automatically creates:

1. **Admin User**
   - Username: `admin`
   - Password: `admin123`
   - Email: `admin@healthcarercm.com`
   - Role: Admin

2. **Agent User**
   - Username: `agent`
   - Password: `agent123`
   - Email: `agent@healthcarercm.com`
   - Role: Agent

3. **Sample Claims** (5 test records for development)

> **Note:** Remove or modify the sample claims insert in production deployments.

## 🔄 Database Migrations

This project uses **DACPAC** for schema deployment, which provides:

- ✅ Automated schema comparison
- ✅ Safe schema updates
- ✅ Rollback capability
- ✅ Pre/post-deployment scripts
- ✅ Azure DevOps integration

The .NET API uses **Entity Framework Core** migrations for development, but the **SQL Database Project is the source of truth** for production deployments.

## 🛡️ Security Best Practices

1. **Never commit connection strings** with credentials to source control
2. Use **Azure Key Vault** for production secrets
3. Enable **SQL Server Auditing** in Azure
4. Use **Managed Identity** for Azure App Service connections
5. Implement **Row-Level Security** if multi-tenant
6. Enable **Transparent Data Encryption (TDE)** on Azure SQL
7. Use **Azure SQL Firewall** rules to restrict access

## 📝 CI/CD Pipeline Example

```yaml
trigger:
  branches:
    include:
    - main
    - develop

pool:
  vmImage: 'windows-latest'

variables:
  buildConfiguration: 'Release'
  sqlProjectPath: 'HealthcareRCM.API/HealthcareRCM.Database/HealthcareRCM.Database.sqlproj'

stages:
- stage: Build
  jobs:
  - job: BuildDacpac
    steps:
    - task: VSBuild@1
      displayName: 'Build SQL Database Project'
      inputs:
        solution: '$(sqlProjectPath)'
        configuration: '$(buildConfiguration)'
    
    - task: CopyFiles@2
      displayName: 'Copy DACPAC to Staging'
      inputs:
        SourceFolder: '$(Build.SourcesDirectory)/HealthcareRCM.API/HealthcareRCM.Database/bin/$(buildConfiguration)'
        Contents: '**/*.dacpac'
        TargetFolder: '$(Build.ArtifactStagingDirectory)'
    
    - task: PublishBuildArtifacts@1
      displayName: 'Publish DACPAC Artifact'
      inputs:
        PathtoPublish: '$(Build.ArtifactStagingDirectory)'
        ArtifactName: 'dacpac'

- stage: Deploy
  dependsOn: Build
  jobs:
  - deployment: DeployToAzureSQL
    environment: 'Production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: DownloadBuildArtifacts@0
            inputs:
              artifactName: 'dacpac'
          
          - task: SqlAzureDacpacDeployment@1
            displayName: 'Deploy to Azure SQL'
            inputs:
              azureSubscription: 'Azure-Subscription-Connection'
              ServerName: '$(SqlServerName)'
              DatabaseName: '$(DatabaseName)'
              SqlUsername: '$(SqlAdminUser)'
              SqlPassword: '$(SqlAdminPassword)'
              DacpacFile: '$(System.ArtifactsDirectory)/dacpac/HealthcareRCM.Database.dacpac'
```

## 🧪 Testing the Deployment

After deployment, verify using:

```sql
-- Check tables exist
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';

-- Check stored procedures exist
SELECT ROUTINE_NAME FROM INFORMATION_SCHEMA.ROUTINES WHERE ROUTINE_TYPE = 'PROCEDURE';

-- Verify admin user exists
SELECT * FROM Users WHERE Username = 'admin';

-- Test dashboard stats procedure
EXEC usp_GetDashboardStats;

-- Test aging breakdown
EXEC usp_GetAgingBreakdown;
```

## 📞 Support

For issues or questions about the database project:
- Check Azure SQL Database logs
- Review deployment history in Azure DevOps
- Verify firewall rules and connection strings
- Check Entity Framework migrations for conflicts

## 📄 License

Healthcare RCM Database Project - Internal Use Only
