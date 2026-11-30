import React, { createContext, useContext, useState } from 'react';
import { VISITS } from '../data/mock';

const VisitsContext = createContext(null);

export function VisitsProvider({ children }) {
  const [visits, setVisits] = useState(VISITS);

  const addVisit = ({ date, start, end, type }) => {
    const number = Math.max(...visits.map((v) => v.number)) + 1;
    const visit = {
      id: 'v' + Date.now(),
      number,
      date,
      time: start,
      endTime: end,
      status: 'Upcoming',
      visitType: type,
      reason: 'Regular follow up and review',
      chiefComplaint: '',
      diagnosis: '',
      investigations: [],
      treatment: [],
    };
    setVisits((prev) => [visit, ...prev]);
    return visit;
  };

  return <VisitsContext.Provider value={{ visits, addVisit }}>{children}</VisitsContext.Provider>;
}

export const useVisits = () => useContext(VisitsContext);
