import { useState, useMemo } from 'react';
import { ALL_STATE_NAMES, getDistrictsByState } from '../../data/indiaLocations.js';

export function LocationSelector({
  stateValue,
  districtValue,
  onStateChange,
  onDistrictChange,
  stateError,
  districtError,
  idPrefix = 'loc'
}) {
  const [stateSearch, setStateSearch] = useState('');
  const [districtSearch, setDistrictSearch] = useState('');

  const filteredStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    if (!q) return ALL_STATE_NAMES;
    return ALL_STATE_NAMES.filter((s) => s.toLowerCase().includes(q));
  }, [stateSearch]);

  const availableDistricts = useMemo(() => {
    const list = getDistrictsByState(stateValue);
    const q = districtSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((d) => d.toLowerCase().includes(q));
  }, [stateValue, districtSearch]);

  const handleStateSelect = (nextState) => {
    onStateChange(nextState);
    onDistrictChange('');
    setDistrictSearch('');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-state`} className="block text-sm font-medium text-[#142B4A]">
          State / Union Territory <span className="text-rose-600">*</span>
        </label>
        <input
          type="text"
          value={stateSearch}
          onChange={(e) => setStateSearch(e.target.value)}
          placeholder="Search states & UTs..."
          aria-label="Search states and union territories"
          className="w-full px-3 py-1.5 text-xs bg-[#F7F9FC] border border-slate-200 rounded-lg text-[#142B4A] placeholder:text-slate-400 focus:outline-none focus:border-[#142B4A]"
        />
        <select
          id={`${idPrefix}-state`}
          value={stateValue}
          onChange={(e) => handleStateSelect(e.target.value)}
          className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#142B4A] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A] ${
            stateError ? 'border-rose-400' : 'border-slate-200'
          }`}
        >
          <option value="">Select State / UT</option>
          {filteredStates.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        {stateError && <p className="text-xs text-rose-600 font-medium">{stateError}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-district`} className="block text-sm font-medium text-[#142B4A]">
          District <span className="text-rose-600">*</span>
        </label>
        <input
          type="text"
          value={districtSearch}
          onChange={(e) => setDistrictSearch(e.target.value)}
          placeholder={stateValue ? `Filter ${stateValue} districts...` : 'Select a state first'}
          disabled={!stateValue}
          aria-label="Search districts"
          className="w-full px-3 py-1.5 text-xs bg-[#F7F9FC] border border-slate-200 rounded-lg text-[#142B4A] placeholder:text-slate-400 focus:outline-none focus:border-[#142B4A] disabled:opacity-60"
        />
        <select
          id={`${idPrefix}-district`}
          value={districtValue}
          onChange={(e) => onDistrictChange(e.target.value)}
          disabled={!stateValue}
          className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-[#142B4A] focus:outline-none focus:ring-2 focus:ring-[#142B4A]/20 focus:border-[#142B4A] disabled:bg-slate-50 ${
            districtError ? 'border-rose-400' : 'border-slate-200'
          }`}
        >
          <option value="">{stateValue ? 'Select District' : 'Select State first'}</option>
          {availableDistricts.map((dist) => (
            <option key={dist} value={dist}>
              {dist}
            </option>
          ))}
        </select>
        {districtError && <p className="text-xs text-rose-600 font-medium">{districtError}</p>}
      </div>
    </div>
  );
}
