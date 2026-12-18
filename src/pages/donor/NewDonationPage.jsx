import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { DonorLayout } from './DonorLayout.jsx';
import { FormInput } from '../../components/common/FormInput.jsx';
import { LocationSelector } from '../../components/common/LocationSelector.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { todayIsoDate } from '../../utils/dateHelpers.js';

export function NewDonationPage() {
  const { state, currentUser, createDonation } = useAppData();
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
  const [deliveryMethod, setDeliveryMethod] = useState('Volunteer Pickup');
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [preferredDate, setPreferredDate] = useState(todayIsoDate());
  const [instructions, setInstructions] = useState('');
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
    const qtyNum = Number(quantity);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      nextErrors.quantity = 'Enter a blanket quantity greater than 0.';
    }
    if (!stateName) nextErrors.state = 'Please select a state or UT.';
    if (!district) nextErrors.district = 'Please select a district.';
    if (!centreId) nextErrors.centreId = 'Please select a collection centre.';
    if (deliveryMethod === 'Volunteer Pickup' && !pickupAddress.trim()) {
      nextErrors.pickupAddress = 'Pickup address is required for Volunteer Pickup.';
    }
    if (!preferredDate) nextErrors.preferredDate = 'Please select a preferred date.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = createDonation({
      quantity: qtyNum,
      stateName,
      district,
      centreId,
      deliveryMethod,
      pickupAddress,
      preferredDate,
      instructions
    });

    if (res.ok) {
      navigate('/donor/my-donations');
    }
  };

  return (
    <DonorLayout
      title="New Blanket Donation"
      subtitle="Submit a blanket contribution for volunteer pickup or self drop-off"
    >
      <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="mb-6 pb-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-[#142B4A] font-display">
            Donation Details
          </h2>
          <p className="text-xs text-[#52647C] mt-1">
            Privacy guarantee: Collection centres will see only your district ({district || 'selected district'}) and Donation ID, never your personal name.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              id="don-quantity"
              label="Blanket Quantity"
              type="number"
              min="1"
              max="5000"
              required
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                setErrors((p) => ({ ...p, quantity: '' }));
              }}
              placeholder="e.g., 20"
              error={errors.quantity}
            />

            <FormInput
              id="don-date"
              label="Preferred Date"
              type="date"
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              error={errors.preferredDate}
            />
          </div>

          <LocationSelector
            idPrefix="don"
            stateValue={stateName}
            districtValue={district}
            onStateChange={(st) => {
              setStateName(st);
              setErrors((p) => ({ ...p, state: '' }));
            }}
            onDistrictChange={(dist) => {
              setDistrict(dist);
              setErrors((p) => ({ ...p, district: '' }));
              const matchedCentre = state.centres.find(
                (c) => c.district.toLowerCase() === dist.toLowerCase()
              );
              if (matchedCentre) setCentreId(matchedCentre.id);
            }}
            stateError={errors.state}
            districtError={errors.district}
          />

          <FormInput
            id="don-centre"
            label="Destination Collection Centre"
            as="select"
            required
            value={centreId}
            onChange={(e) => setCentreId(e.target.value)}
            error={errors.centreId}
          >
            <option value="">Select Collection Centre</option>
            {sortedCentres.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.district}, {c.state})
              </option>
            ))}
          </FormInput>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[#142B4A]">
              Delivery Method <span className="text-rose-600">*</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Volunteer Pickup', 'Self Drop-off'].map((method) => {
                const active = deliveryMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setDeliveryMethod(method)}
                    className={`px-4 py-3 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-[#F0F6FD] border-[#142B4A] text-[#142B4A]'
                        : 'bg-white border-slate-200 text-[#52647C] hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-semibold">{method}</p>
                    <p className="text-xs opacity-80 mt-0.5">
                      {method === 'Volunteer Pickup'
                        ? 'A volunteer collects blankets from your address'
                        : 'You deliver directly to the collection centre'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {deliveryMethod === 'Volunteer Pickup' && (
            <FormInput
              id="don-pickup-address"
              label="Pickup Address"
              as="textarea"
              rows={2}
              required
              value={pickupAddress}
              onChange={(e) => {
                setPickupAddress(e.target.value);
                setErrors((p) => ({ ...p, pickupAddress: '' }));
              }}
              placeholder="House/Flat No, Street, Landmark, PIN code"
              hint="Shared only with the volunteer assigned to your pickup."
              error={errors.pickupAddress}
            />
          )}

          <FormInput
            id="don-instructions"
            label="Additional Instructions"
            as="textarea"
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Packing notes, gate instructions, or preferred pickup window..."
          />

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/donor/dashboard')}
              className="px-4 py-2.5 text-sm font-medium text-[#52647C] bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#142B4A] hover:bg-[#0E1F36] rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" />
              Submit Donation
            </button>
          </div>
        </form>
      </div>
    </DonorLayout>
  );
}
