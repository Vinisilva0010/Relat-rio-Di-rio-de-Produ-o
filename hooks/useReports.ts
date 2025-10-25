
import { useState, useEffect, useCallback } from 'react';
import type { Report } from '../types';

const STORAGE_KEY = 'zanvexis-production-reports';

/**
 * Custom hook for managing production reports.
 * Handles loading from and saving to localStorage.
 * @returns An object containing the reports array and functions to manage them.
 */
export const useReports = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load reports from localStorage on initial render
  useEffect(() => {
    try {
      const storedReports = localStorage.getItem(STORAGE_KEY);
      if (storedReports) {
        setReports(JSON.parse(storedReports));
      }
    } catch (error) {
      console.error("Failed to load reports from localStorage", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save reports to localStorage whenever the reports state changes
  useEffect(() => {
    if(isLoaded){
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
        } catch (error) {
            console.error("Failed to save reports to localStorage", error);
        }
    }
  }, [reports, isLoaded]);

  /**
   * Adds a new report to the collection.
   * @param report The report object to add.
   */
  const addReport = useCallback((report: Omit<Report, 'id'>) => {
    const newReport: Report = { ...report, id: new Date().toISOString() };
    setReports(prevReports => [newReport, ...prevReports]);
  }, []);

  /**
   * Deletes a report from the collection by its ID.
   * @param reportId The ID of the report to delete.
   */
  const deleteReport = useCallback((reportId: string) => {
    setReports(prevReports => prevReports.filter(r => r.id !== reportId));
  }, []);

  return { reports, addReport, deleteReport, isLoaded };
};
