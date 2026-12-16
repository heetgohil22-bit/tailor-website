import React, { useMemo, useState } from 'react';
import { Ruler, Search, Save, Settings, Loader2, UserPlus } from 'lucide-react';
import { BoutiqueSettings, CustomerMeasurement } from '../../types/boutique';
import {
  updateBoutiqueSettingsAdmin,
  upsertMeasurementAdmin,
} from '../../services/boutiqueApi';
import { useToast } from '../Toast';

interface MeasurementsAndSettingsTabProps {
  measurements: CustomerMeasurement[];
  settings: BoutiqueSettings;
  onRefresh: () => Promise<void>;
}

export const MeasurementsAndSettingsTab: React.FC<MeasurementsAndSettingsTabProps> = ({
  measurements,
  settings,
  onRefresh,
}) => {
  const { showToast } = useToast();

  // Measurements Book state
  const [phoneSearch, setPhoneSearch] = useState('');
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [bust, setBust] = useState('');
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');
  const [shoulder, setShoulder] = useState('');
  const [sleeveLength, setSleeveLength] = useState('');
  const [blouseLength, setBlouseLength] = useState('');
  const [notes, setNotes] = useState('');
  const [savingMeasurement, setSavingMeasurement] = useState(false);

  // Boutique Settings state
  const [startTime, setStartTime] = useState(settings.delivery_start_time);
  const [endTime, setEndTime] = useState(settings.delivery_end_time);
  const [freeRadius, setFreeRadius] = useState(String(settings.free_delivery_radius_km));
  const [partnersText, setPartnersText] = useState(settings.delivery_partners_text);
  const [whatsappNum, setWhatsappNum] = useState(settings.whatsapp_number);
  const [shopAddress, setShopAddress] = useState(settings.shop_address);
  const [savingSettings, setSavingSettings] = useState(false);

  const filteredCustomers = useMemo(() => {
    const q = phoneSearch.trim().toLowerCase();
    if (!q) return measurements;
    return measurements.filter(
      (m) =>
        m.phone.toLowerCase().includes(q) || m.customer_name.toLowerCase().includes(q)
    );
  }, [measurements, phoneSearch]);

  const loadCustomerIntoForm = (m: CustomerMeasurement) => {
    setMName(m.customer_name);
    setMPhone(m.phone);
    setBust(m.bust);
    setWaist(m.waist);
    setHip(m.hip);
    setShoulder(m.shoulder);
    setSleeveLength(m.sleeve_length);
    setBlouseLength(m.blouse_length);
    setNotes(m.notes);
  };

  const clearMeasurementForm = () => {
    setMName('');
    setMPhone('');
    setBust('');
    setWaist('');
    setHip('');
    setShoulder('');
    setSleeveLength('');
    setBlouseLength('');
    setNotes('');
  };

  const handleSaveMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mPhone.trim()) {
      showToast('Customer Name and Phone Number are required.', 'error');
      return;
    }
    setSavingMeasurement(true);
    try {
      await upsertMeasurementAdmin({
        customer_name: mName,
        phone: mPhone,
        bust,
        waist,
        hip,
        shoulder,
        sleeve_length: sleeveLength,
        blouse_length: blouseLength,
        notes,
      });
      await onRefresh();
      showToast(`Measurements saved for ${mName}!`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save measurements.', 'error');
    } finally {
      setSavingMeasurement(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateBoutiqueSettingsAdmin({
        id: 1,
        delivery_start_time: startTime.trim() || '10:00 AM',
        delivery_end_time: endTime.trim() || '11:00 PM',
        free_delivery_radius_km: Math.max(0, Number(freeRadius) || 0),
        delivery_partners_text: partnersText.trim() || 'Wefast / Porter',
        whatsapp_number: whatsappNum.replace(/\D/g, '') || '919820687171',
        shop_address: shopAddress.trim(),
      });
      await onRefresh();
      showToast('Boutique & delivery settings updated!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Customer Measurements Book */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
              <Ruler className="w-5 h-5 text-maroon" />
              Customer Measurements Book
            </h2>
            <p className="text-sm text-charcoal/70">
              Search repeat customers by phone number and save exact blouse/suit measurements.
            </p>
          </div>
          <button
            type="button"
            onClick={clearMeasurementForm}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cream border border-gold/40 text-xs font-semibold hover:border-maroon"
          >
            <UserPlus className="w-3.5 h-3.5 text-maroon" />
            New Entry
          </button>
        </div>

        {/* Search Saved Customers */}
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={phoneSearch}
            onChange={(e) => setPhoneSearch(e.target.value)}
            placeholder="Search saved customers by phone number or name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/70 border border-gold/35 text-sm"
          />
        </div>

        {/* Saved Customer Chips */}
        <div className="flex flex-wrap gap-2">
          {filteredCustomers.map((cust) => (
            <button
              key={cust.id}
              type="button"
              onClick={() => loadCustomerIntoForm(cust)}
              className={`px-3.5 py-2 rounded-xl border text-left text-xs transition-all ${
                mPhone === cust.phone
                  ? 'bg-maroon text-ivory border-maroon'
                  : 'bg-ivory border-gold/30 hover:border-maroon text-charcoal'
              }`}
            >
              <span className="font-bold block">{cust.customer_name}</span>
              <span className="opacity-75">{cust.phone}</span>
            </button>
          ))}
        </div>

        {/* Measurement Editor Form */}
        <form
          onSubmit={handleSaveMeasurement}
          className="bg-cream rounded-3xl p-6 border border-gold/35 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Phone Number (Unique) *
              </label>
              <input
                type="tel"
                required
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Bust', value: bust, setter: setBust, ph: 'e.g. 36"' },
              { label: 'Waist', value: waist, setter: setWaist, ph: 'e.g. 30"' },
              { label: 'Hip', value: hip, setter: setHip, ph: 'e.g. 39"' },
              { label: 'Shoulder', value: shoulder, setter: setShoulder, ph: 'e.g. 14.5"' },
              {
                label: 'Sleeve Length',
                value: sleeveLength,
                setter: setSleeveLength,
                ph: 'e.g. 10.5"',
              },
              {
                label: 'Blouse Length',
                value: blouseLength,
                setter: setBlouseLength,
                ph: 'e.g. 14.5"',
              },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.ph}
                  className="w-full px-3 py-2 rounded-xl bg-ivory border border-gold/35 text-sm"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              Fit &amp; Style Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Padded princess cut, side zip, 1.5 inch margin..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-gold/35 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingMeasurement}
              className="px-6 py-2.5 rounded-full bg-maroon hover:bg-maroon-dark text-ivory text-sm font-semibold inline-flex items-center gap-2"
            >
              {savingMeasurement ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Customer Measurements
            </button>
          </div>
        </form>
      </div>

      {/* Right: Delivery & Boutique Settings */}
      <div className="lg:col-span-5 space-y-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-charcoal flex items-center gap-2">
            <Settings className="w-5 h-5 text-maroon" />
            Delivery &amp; Boutique Settings
          </h2>
          <p className="text-sm text-charcoal/70">
            Configure free local radius, delivery hours, Wefast/Porter text, and WhatsApp.
          </p>
        </div>

        <form
          onSubmit={handleSaveSettings}
          className="bg-ivory rounded-3xl p-6 border border-gold/35 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Delivery Start
              </label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
                Delivery End
              </label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              Free Local Delivery Radius (km)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={freeRadius}
              onChange={(e) => setFreeRadius(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              Delivery Partners Display Text
            </label>
            <input
              type="text"
              value={partnersText}
              onChange={(e) => setPartnersText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              WhatsApp Number (with 91 country code)
            </label>
            <input
              type="text"
              value={whatsappNum}
              onChange={(e) => setWhatsappNum(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal/70 mb-1">
              Shop Address
            </label>
            <textarea
              rows={3}
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-gold/35 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="w-full py-3 rounded-full bg-charcoal hover:bg-maroon text-ivory text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {savingSettings ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Update Boutique Settings
          </button>
        </form>
      </div>
    </div>
  );
};
