/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

export interface AnalysisData {
  summary: string;
  keywords: string[];
  generated_prompt: string;
  transcript: string;
}

export interface ConfigurationData {
  category: string;
  ageGroup: string;
  groupSize: string;
  duration: string;
  mood: string;
  materials: string[];
  customMaterials: string;
  specialWishes: string;
}

export interface Example {
  title: string;
  url: string;
}