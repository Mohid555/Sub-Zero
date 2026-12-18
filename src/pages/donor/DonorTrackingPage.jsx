import { useMemo, useState } from 'react';
import { DonorLayout } from './DonorLayout.jsx';
import { TrackingTimeline } from '../../components/dashboard/TrackingTimeline.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { getDonorTrackingSteps } from '../../utils/statusHelpers.js';
import { formatDate } from '../../utils/dateHelpers.js';

export function DonorTrackingPage() {
  const { state, currentUser } = useAppData();
  const myDonations = useMemo(
    () => state.donations.filter((d) => d.donorId === currentUser?.id),
    [state.donations, currentUser?.id]
  );

  const [selectedId, setSelectedId] = useState(myDonations[0]?.id || '');
  const activeDonation =
    myDonations.find((d) => d.id === selectedId) || myDonations[0] || null;

  return (
    <DonorLayout
      title="Donation Tracking"
      subtitle="Follow each milestone from submission to collection centre confirmation"
    >
      {myDonations.length === 0 ? (
        <EmptyState
          title="No donations to track"
          description="Once you submit a blanket donation, its live milestone timeline will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden h-fit">
            <div className="px-4 py-3 bg-[#F7F9FC] border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#142B4A] font-display">
                Select Donation
              </h2>
            </div>
            {myDonations.map((d) => {
              const isSelected = activeDonation?.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-[#F0F6FD]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#142B4A] font-mono-num">
                      {d.id} · {d.quantity} blankets
                    </p>
                    <p className="text-xs text-[#52647C] truncate mt-0.5">
                      {d.centreName} · {d.deliveryMethod}
                      {d.volunteerName ? ` · Volunteer: ${d.volunteerName}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            {activeDonation && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-medium text-[#52647C]">
                      {activeDonation.deliveryMethod} · Scheduled {formatDate(activeDonation.preferredDate)}
                    </p>
                    <h3 className="text-lg font-bold text-[#142B4A] font-display mt-0.5">
                      {activeDonation.id} — {activeDonation.quantity} Blankets
                    </h3>
                    <p className="text-xs text-[#52647C] mt-1">
                      Destination: {activeDonation.centreName} · Volunteer:{' '}
                      <span className="font-medium text-[#142B4A]">
                        {activeDonation.volunteerName ||
                          (activeDonation.deliveryMethod === 'Self Drop-off'
                            ? 'Self Drop-off'
                            : 'Pending Claim')}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={activeDonation.status} />
                </div>

                {activeDonation.deliveryMethod === 'Self Drop-off' && (
                  <p className="text-xs text-[#52647C] bg-[#F7F9FC] border border-slate-200 rounded-lg px-3.5 py-2.5">
                    Volunteer pickup stages are skipped for Self Drop-off donations.
                  </p>
                )}

                <TrackingTimeline
                  steps={getDonorTrackingSteps(activeDonation)}
                  cancelled={activeDonation.status === 'Cancelled'}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </DonorLayout>
  );
}
