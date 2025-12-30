
export interface ShortageAnalysis {
  medicineName: string;
  primaryCause: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  causes: {
    demandIncrease: string;
    supplyDelay: string;
    seasonalFactors: string;
    regulatoryIssues: string;
  };
  trendData: {
    name: string;
    demand: number;
    supply: number;
  }[];
  therapeuticAlternatives: string[];
  estimatedResolution: string;
  sources: {
    title: string;
    uri: string;
  }[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
