import { BUSINESS_PHONES, BUSINESS_EMAILS } from '../util/contact';

export const ContactSelector = ({
  selectedPhoneId,
  onSelectPhoneId,
  selectedEmailId,
  onSelectEmailId,
}) => (
  <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
        Atención por WhatsApp
      </p>
      <div className="flex gap-2">
        {BUSINESS_PHONES.map((p) => {
          const active = selectedPhoneId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPhoneId(p.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>

    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
        Confirmación por correo
      </p>
      <div className="flex gap-2">
        {BUSINESS_EMAILS.map((e) => {
          const active = selectedEmailId === e.id;
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => onSelectEmailId(e.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-300'
              }`}
            >
              {e.label}
            </button>
          );
        })}
      </div>
    </div>
  </div>
);