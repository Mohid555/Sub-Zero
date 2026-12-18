import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { ShelterLayout } from './ShelterLayout.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';

export function RequestBlanketsPage() {
  const { state, currentUser, createShelterRequest } = useAppData();
  const navigate = useNavigate();

  const [quantity, setQuantity] = useState('');
  const [stateName, setStateName] = useState(currentUser?.state || 'Tamil Nadu');
  const [district, setDistrict] = useState(currentUser?.district || 'Erode');
  const [centreId, setCentreId] = useState(() => {
    const match = state.centres.find(
      (c) => c.district.toLowerCase() === (currentUser?.district || '').toLowerCase()
    );
    return match ? match.id : state.centres[0]?.id || '';
  });
  const [deliveryAddress, setDeliveryAddress] = useState(currentUser?.address || '');
  const [priority, setPriority] = useState('Normal');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  const sortedCentres = useMemo(() => {
    return [...state.centres].sort((a, b) => {
      const aMatch = a.district.toLowerCase() === (district || '').toLowerCase() ? -1 : 0;
      const bMatch = b.district.toLowerCase() === (district || '').toLowerCase() ? -1 : 0;
      return aMatch - bMatch;
    });
  }, [state.centres, district]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      nextErrors.quantity = 'Enter a valid blanket quantity greater than 0.';
    }
    if (!stateName) nextErrors.state = 'Please select a state or UT.';
    if (!district) nextErrors.district = 'Please select a district.';
    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = 'Complete delivery address is required.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = createShelterRequest({
      centreId,
      quantity: qty,
      priority,
      stateName,
      district,
      deliveryAddress,
      description
    });

    if (res.ok) {
      navigate('/shelter/my-requests');
    }
  };

  return (
    <ShelterLayout
      title="Request Blankets"
      subtitle="Submit a blanket supply request with your shelter's current delivery address"
    >
      <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              id="req-quantity"
              label="Required Blanket Quantity"
              type="number"
              min="1"
              max="5000"
              required
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setErrors((p) => ({ ...p, quantity: '' }));
              }}
              placeholder="e.g., 15"
              error={errors.quantity}
            />

            <FormInput
              id="req-priority"
              label="Priority Level"
              as="select"
              required
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </FormInput>
          </div>

          <LocationSelector
            idPrefix="req"
            stateValue={stateName}
            districtValue={district}
            onStateChange={(st) => {
              setStateName(st);
              setErrors((p) => ({ ...p, state: '' }));
            }}
            onDistrictChange={(dist) => {
              setDistrict(dist);
              setErrors((p) => ({ ...p, district: '' }));
              const matched = state.centres.find(
                (c) => c.district.toLowerCase() === dist.toLowerCase()
              );
              if (matched) setCentreId(matched.id);
            }}
            stateError={errors.state}
            districtError={errors.district}
          />

          <FormInput
            id="req-centre"
            label="Preferred Collection Centre"
            as="select"
            value={centreId}
            onChange={(e) => setCentreId(e.target.value)}
          >
            {sortedCentres.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.district})
              </option>
            ))}
          </FormInput>

          <FormInput
            id="req-address"
            label="Complete Delivery Address"
            as="textarea"
            rows={2}
            required
            value={deliveryAddress}
            onChange={(e) => {
              setDeliveryAddress(e.target.value);
              setErrors((p) => ({ ...p, deliveryAddress: '' }));
            }}
            placeholder="Street, landmark, district, PIN code"
            hint="This address is captured as an immutable snapshot for this request."
            error={errors.deliveryAddress}
          />

          <FormInput
            id="req-description"
            label="Additional Description"
            as="textarea"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Resident group details, cold-wave urgency, or unloading instructions..."
          />

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/shelter/dashboard')}
              className="px-4 py-2.5 text-sm font-medium text-[#52647C] bg-white border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[#142B4A] text-white rounded-lg hover:bg-[#0E1F36]"
            >
              <Send className="w-4 h-4" />
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </ShelterLayout>
  );
}
