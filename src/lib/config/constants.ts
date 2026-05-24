/**
 * Application-wide constants: providers, regions, services, currencies.
 * @author Yassim BEN HADDOU
 */

// ---------------------------------------------------------------------------
// Cloud Providers
// ---------------------------------------------------------------------------

export const PROVIDERS = ["AWS", "Azure", "GCP"] as const;
export type ProviderKey = (typeof PROVIDERS)[number];

export const PROVIDER_LABELS: Record<ProviderKey, string> = {
  AWS: "Amazon Web Services",
  Azure: "Microsoft Azure",
  GCP: "Google Cloud Platform",
};

export const PROVIDER_COLORS: Record<ProviderKey, string> = {
  AWS: "#FF9900",
  Azure: "#0078D4",
  GCP: "#4285F4",
};

// ---------------------------------------------------------------------------
// Service Categories
// ---------------------------------------------------------------------------

export const SERVICE_CATEGORIES = [
  "compute",
  "storage",
  "database",
  "network",
  "ai",
  "serverless",
  "monitoring",
  "security",
] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  compute: "Compute",
  storage: "Storage",
  database: "Database",
  network: "Networking",
  ai: "AI / ML",
  serverless: "Serverless",
  monitoring: "Monitoring",
  security: "Security",
};

// ---------------------------------------------------------------------------
// Services per provider
// ---------------------------------------------------------------------------

export const SERVICES_BY_PROVIDER: Record<ProviderKey, string[]> = {
  AWS: [
    "EC2",
    "S3",
    "RDS",
    "Lambda",
    "CloudFront",
    "EKS",
    "ElastiCache",
    "SageMaker",
    "CloudWatch",
    "WAF",
  ],
  Azure: [
    "Virtual Machines",
    "Blob Storage",
    "Azure SQL",
    "Azure Functions",
    "CDN",
    "AKS",
    "Azure Cache",
    "Azure ML",
    "Monitor",
    "Firewall",
  ],
  GCP: [
    "Compute Engine",
    "Cloud Storage",
    "Cloud SQL",
    "Cloud Functions",
    "Cloud CDN",
    "GKE",
    "Memorystore",
    "Vertex AI",
    "Cloud Monitoring",
    "Cloud Armor",
  ],
};

// ---------------------------------------------------------------------------
// Regions
// ---------------------------------------------------------------------------

export const REGIONS_BY_PROVIDER: Record<ProviderKey, string[]> = {
  AWS: [
    "us-east-1",
    "us-east-2",
    "us-west-1",
    "us-west-2",
    "eu-west-1",
    "eu-west-2",
    "eu-central-1",
    "ap-southeast-1",
    "ap-northeast-1",
    "sa-east-1",
  ],
  Azure: [
    "eastus",
    "eastus2",
    "westus",
    "westus2",
    "westeurope",
    "northeurope",
    "germanywestcentral",
    "southeastasia",
    "japaneast",
    "brazilsouth",
  ],
  GCP: [
    "us-central1",
    "us-east1",
    "us-west1",
    "us-west2",
    "europe-west1",
    "europe-west2",
    "europe-west3",
    "asia-southeast1",
    "asia-northeast1",
    "southamerica-east1",
  ],
};

export const REGION_DISPLAY_NAMES: Record<string, string> = {
  // AWS
  "us-east-1": "US East (N. Virginia)",
  "us-east-2": "US East (Ohio)",
  "us-west-1": "US West (N. California)",
  "us-west-2": "US West (Oregon)",
  "eu-west-1": "Europe (Ireland)",
  "eu-west-2": "Europe (London)",
  "eu-central-1": "Europe (Frankfurt)",
  "ap-southeast-1": "Asia Pacific (Singapore)",
  "ap-northeast-1": "Asia Pacific (Tokyo)",
  "sa-east-1": "South America (São Paulo)",
  // Azure
  eastus: "East US",
  eastus2: "East US 2",
  westus: "West US",
  westus2: "West US 2",
  westeurope: "West Europe",
  northeurope: "North Europe",
  germanywestcentral: "Germany West Central",
  southeastasia: "Southeast Asia",
  japaneast: "Japan East",
  brazilsouth: "Brazil South",
  // GCP
  "us-central1": "US Central (Iowa)",
  "us-east1": "US East (South Carolina)",
  "us-west1": "US West (Oregon)",
  "us-west2": "US West (Los Angeles)",
  "europe-west1": "Europe West (Belgium)",
  "europe-west2": "Europe West (London)",
  "europe-west3": "Europe West (Frankfurt)",
  "asia-southeast1": "Asia Southeast (Singapore)",
  "asia-northeast1": "Asia Northeast (Tokyo)",
  "southamerica-east1": "South America East (São Paulo)",
};

// ---------------------------------------------------------------------------
// Currencies
// ---------------------------------------------------------------------------

export const SUPPORTED_CURRENCIES = ["EUR", "USD", "GBP"] as const;
export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  EUR: "Euro",
  USD: "US Dollar",
  GBP: "British Pound",
};

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

export const HOURS_PER_MONTH = 730; // 365 * 24 / 12
export const DAYS_PER_MONTH = 30.44;
export const AVAILABILITY_SCORE_MAX = 100;

export const LOCAL_STORAGE_KEYS = {
  savedScenarios: "cloud-cost-insights:saved-scenarios",
  preferredCurrency: "cloud-cost-insights:preferred-currency",
  preferredTheme: "cloud-cost-insights:preferred-theme",
} as const;

export const QUERY_STALE_TIME_MS = 5 * 60 * 1_000; // 5 minutes
export const QUERY_CACHE_TIME_MS = 30 * 60 * 1_000; // 30 minutes
