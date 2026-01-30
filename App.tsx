
import React, { useState, useEffect } from 'react';
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';
import Layout from './components/Layout';
import TreatmentWorkflow from './components/TreatmentWorkflow';
import AgendaView from './components/AgendaView';
import DentistManager from './components/DentistManager';
import CatalogManager from './components/CatalogManager';
import BillingManager from './components/BillingManager';
import SettingsManager from './components/SettingsManager';
import PatientList from './components/PatientList';
import PatientRecord from './components/PatientRecord';
import { 
  Patient, Dentist, TreatmentCatalogItem, PatientTreatment, 
  TreatmentStatus, PaymentMethod, Appointment, InsuranceProvider,
  FiscalData, Client, ManualInvoice, PatientDocument
} from './types';

const getEnv = (key: string): string => {
  try {
    if (typeof process !== 'undefined' && process.env) {
      if (process.env[key]) return process.env[key] as string;
      if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`] as string;
    }
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      // @ts-ignore
      if (import.meta.env[key]) return import.meta.env[key];
      // @ts-ignore
      if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
    }
    const win = (window as any);
    return win[key] || win[`VITE_${key}`] || win.env?.[key] || win.env?.[`VITE_${key}`] || '';
  } catch (e) { return ''; }
};

const SUPABASE_URL = getEnv('SUPABASE_URL');
const SUPABASE_KEY = getEnv('SUPABASE_ANON_KEY');

const localDB = {
  save: (key: string, data: any) => localStorage.setItem(`dentasap_${key}`, JSON.stringify(data)),
  load: (key: string) => {
    const data = localStorage.getItem(`dentasap_${key}`);
    return data ? JSON.parse(data) : null;
  }
};

const DEFAULT_FISCAL: FiscalData = {
  companyName: 'MI CLÍNICA DENTAL S.L.',
  cif: 'B12345678',
  address: 'Calle Mayor 1, Planta 2',
  postalCode: '28001',
  city: 'Madrid',
  email: 'clinica@dentalsap.pro',
  phone: '912345678'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [loading, setLoading] = useState(true);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [autoOpenAgendaWithPatient, setAutoOpenAgendaWithPatient] = useState<string | null>(null);

  const [patients, setPatients] = useState<Patient[]>(localDB.load('patients') || []);
  const [dentists, setDentists] = useState<Dentist[]>(localDB.load('dentists') || []);
  const [catalog, setCatalog] = useState<TreatmentCatalogItem[]>(localDB.load('catalog') || []);
  const [treatments, setTreatments] = useState<PatientTreatment[]>(localDB.load('treatments') || []);
  const [appointments, setAppointments] = useState<Appointment[]>(localDB.load('appointments') || []);
  const [insurances, setInsurances] = useState<InsuranceProvider[]>(localDB.load('insurances') || []);
  const [fiscalData, setFiscalData] = useState<FiscalData>(localDB.load('fiscal') || DEFAULT_FISCAL);
  const [clients, setClients] = useState<Client[]>(localDB.load('clients') || []);
  const [manualInvoices, setManualInvoices] = useState<ManualInvoice[]>(localDB.load('manual_invoices') || []);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState<number>(localDB.load('last_invoice_num') || 1);
  const [patientDocuments, setPatientDocuments] = useState<PatientDocument[]>(localDB.load('patient_docs') || []);

  useEffect(() => {
    const init = async () => {
      if (SUPABASE_URL && SUPABASE_KEY) {
        try {
          const client = createClient(SUPABASE_URL, SUPABASE_KEY);
          setSupabase(client);

          const [
            { data: p }, { data: d }, { data: c }, { data: t }, 
            { data: a }, { data: i }, { data: f }, { data: cl }, 
            { data: mi }, { data: docs }
          ] = await Promise.all([
            client.from('patients').select('*'),
            client.from('dentists').select('*'),
            client.from('service_catalog').select('*'),
            client.from('treatments').select('*'),
            client.from('appointments').select('*'),
            client.from('insurances').select('*'),
            client.from('fiscal_data').select('*'),
            client.from('clients').select('*'),
            client.from('manual_invoices').select('*'),
            client.from('patient_documents').select('*')
          ]);

          if (p) setPatients(p);
          if (d) setDentists(d);
          if (c) setCatalog(c);
          if (t) setTreatments(t);
          if (a) setAppointments(a);
          if (i) setInsurances(i);
          if (f && f.length > 0) setFiscalData(f[0]);
          if (cl) setClients(cl);
          if (mi) setManualInvoices(mi);
          if (docs) setPatientDocuments(docs);

          const maxClinica = (t || []).reduce((max, curr) => Math.max(max, curr.invoiceNumber || 0), 0);
          const maxManual = (mi || []).reduce((max, curr) => Math.max(max, curr.invoiceNumber || 0), 0);
          setNextInvoiceNumber(Math.max(maxClinica, maxManual) + 1);

        } catch (e) {
          console.error("DentaSAP Cloud Error:", e);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  useEffect(() => {
    localDB.save('patients', patients);
    localDB.save('dentists', dentists);
    localDB.save('catalog', catalog);
    localDB.save('treatments', treatments);
    localDB.save('appointments', appointments);
    localDB.save('insurances', insurances);
    localDB.save('fiscal', fiscalData);
    localDB.save('clients', clients);
    localDB.save('manual_invoices', manualInvoices);
    localDB.save('last_invoice_num', nextInvoiceNumber);
    localDB.save('patient_docs', patientDocuments);
  }, [patients, dentists, catalog, treatments, appointments, insurances, fiscalData, clients, manualInvoices, nextInvoiceNumber, patientDocuments]);

  const savePatient = async (p: Patient) => {
    const isNew = !p.id;
    const patientToSave = { ...p };
    if (!patientToSave.id) patientToSave.id = `P-${Date.now()}`;

    // Solo generamos presupuesto si NO es nuevo (o si ya tenía tratamientos previos)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const newPatientTreatments = treatments.filter(t => 
      t.patientId === patientToSave.id && 
      t.status === TreatmentStatus.OFERTADO &&
      t.createdAt >= fiveMinutesAgo
    );

    if (!isNew && newPatientTreatments.length > 0) {
      const budgetDoc: PatientDocument = {
        id: `DOC-${Date.now()}`,
        patientId: patientToSave.id,
        title: `Presupuesto Odontológico #${Date.now().toString().substring(7)}`,
        type: 'PRESUPUESTO',
        createdAt: new Date().toISOString(),
        content: {
          items: newPatientTreatments.map(t => ({
            description: t.description,
            price: t.price,
            notes: t.notes
          })),
          total: newPatientTreatments.reduce((s, t) => s + t.price, 0)
        }
      };
      
      setPatientDocuments(prev => [...prev, budgetDoc]);
      if (supabase) {
        await supabase.from('patient_documents').insert(budgetDoc);
      }
    }

    setPatients(prev => {
      const exists = prev.find(x => x.id === patientToSave.id);
      return exists ? prev.map(x => x.id === patientToSave.id ? patientToSave : x) : [...prev, patientToSave];
    });

    setSelectedPatientId(null);
    setIsAddingPatient(false);

    if (supabase) {
      await supabase.from('patients').upsert(patientToSave);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: TreatmentStatus, extra?: any) => {
    const updates: any = { status: newStatus };
    const dateToUse = extra?.date || new Date().toISOString();

    if (newStatus === TreatmentStatus.ACEPTADO) updates.acceptedAt = dateToUse;
    if (newStatus === TreatmentStatus.REALIZADO) {
      updates.performedAt = dateToUse;
      const t = treatments.find(x => x.id === id);
      const d = dentists.find(dent => dent.id === t?.dentistId);
      updates.commissionAmount = (t?.price || 0) * ((d?.standardCommissionPct || 0) / 100);
    }
    if (newStatus === TreatmentStatus.COBRADO) {
      updates.paidAt = dateToUse;
      updates.paymentMethod = extra?.method || PaymentMethod.TARJETA;
    }
    if (newStatus === TreatmentStatus.FACTURADO) {
      // VALIDACIÓN CRONOLÓGICA DE FACTURACIÓN
      const allInvoices = [...treatments.filter(t => t.invoiceNumber), ...manualInvoices];
      if (allInvoices.length > 0) {
        const lastInvoice = allInvoices.sort((a, b) => (b.invoiceNumber || 0) - (a.invoiceNumber || 0))[0];
        // FIX: Access date property via casting to any to handle union type between PatientTreatment and ManualInvoice
        const lastDate = new Date((lastInvoice as any).date || (lastInvoice as any).invoicedAt || (lastInvoice as any).paidAt || (lastInvoice as any).createdAt);
        const newDate = new Date(dateToUse);
        
        if (newDate < lastDate) {
          alert(`ERROR FISCAL: No puede emitir la factura nº ${nextInvoiceNumber} con fecha ${newDate.toLocaleDateString()} porque es anterior a la última factura emitida (${lastInvoice.invoiceNumber}) de fecha ${lastDate.toLocaleDateString()}. Por favor, seleccione una fecha posterior o igual.`);
          return;
        }
      }

      updates.invoicedAt = dateToUse;
      updates.invoiceId = `FAC-${nextInvoiceNumber.toString().padStart(5, '0')}`;
      updates.invoiceNumber = nextInvoiceNumber;
      setNextInvoiceNumber(prev => prev + 1);
    }

    setTreatments(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    if (supabase) {
      await supabase.from('treatments').update(updates).eq('id', id);
    }
  };

  const handleUpdateTreatmentNotes = async (id: string, newNotes: string) => {
    setTreatments(prev => prev.map(t => t.id === id ? { ...t, notes: newNotes } : t));
    if (supabase) {
      await supabase.from('treatments').update({ notes: newNotes }).eq('id', id);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-[#354a5f] font-black uppercase text-[10px] tracking-[0.2em]">DentaSAP Cloud Sync...</p>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <KPIBox label="Ofertados" value={treatments.filter(t => t.status === TreatmentStatus.OFERTADO).length} color="border-l-yellow-400" />
            <KPIBox label="Total Facturado" value={(treatments.filter(t => t.status === TreatmentStatus.FACTURADO).reduce((s,t) => s+t.price,0) + manualInvoices.reduce((s,i) => s+i.total, 0)).toFixed(2) + "€"} color="border-l-blue-500" />
            <KPIBox label="Pacientes" value={patients.length} color="border-l-green-600" />
            <KPIBox label="Próxima Factura" value={`#${nextInvoiceNumber.toString().padStart(5, '0')}`} color="border-l-gray-800" />
          </div>
          <TreatmentWorkflow 
            treatments={treatments} dentists={dentists} catalog={catalog} 
            patients={patients}
            onUpdateStatus={handleUpdateStatus} 
            onNavigateToPatient={id => { setSelectedPatientId(id); setActiveTab('patients'); }} 
          />
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="space-y-4">
          {!selectedPatientId && !isAddingPatient ? (
            <PatientList patients={patients} insurances={insurances} onAdd={() => setIsAddingPatient(true)} onView={setSelectedPatientId} />
          ) : (
            <PatientRecord 
              patient={patients.find(p => p.id === selectedPatientId)} 
              insurances={insurances} catalog={catalog} dentists={dentists}
              treatments={treatments.filter(t => t.patientId === (selectedPatientId || ''))}
              documents={patientDocuments.filter(d => d.patientId === (selectedPatientId || ''))}
              fiscalData={fiscalData}
              onCancel={() => { setSelectedPatientId(null); setIsAddingPatient(false); }}
              onSave={savePatient}
              onScheduleAppointment={(id) => {
                setAutoOpenAgendaWithPatient(id);
                setActiveTab('agenda');
              }}
              onAddTreatment={async (t) => {
                const newT = { 
                  ...t, 
                  id: `T-${Date.now()}`, 
                  status: TreatmentStatus.OFERTADO, 
                  createdAt: new Date().toISOString(),
                  offeredAt: new Date().toISOString()
                } as PatientTreatment;
                setTreatments(prev => [...prev, newT]);
                if (supabase) { await supabase.from('treatments').upsert(newT); }
              }}
              onUpdateTreatmentStatus={handleUpdateStatus}
              onUpdateTreatmentNotes={handleUpdateTreatmentNotes}
            />
          )}
        </div>
      )}

      {activeTab === 'dentists' && <DentistManager dentists={dentists} onSaveDentist={(d) => {
        setDentists(prev => {
          const exists = prev.find(x => x.id === d.id);
          return exists ? prev.map(x => x.id === d.id ? d : x) : [...prev, d];
        });
        if (supabase) supabase.from('dentists').upsert(d);
      }} catalog={catalog} />}
      
      {activeTab === 'treatments' && (
        <CatalogManager 
          catalog={catalog} 
          onSaveCatalog={async (item) => {
            setCatalog(prev => {
              const exists = prev.find(x => x.id === item.id);
              return exists ? prev.map(x => x.id === item.id ? item : x) : [...prev, item];
            });
            if (supabase) await supabase.from('service_catalog').upsert(item);
          }} 
          insurances={insurances} 
        />
      )}

      {activeTab === 'agenda' && (
        <AgendaView 
          dentists={dentists} appointments={appointments} patients={patients} 
          onAddAppointment={async (a) => {
            setAppointments(prev => [...prev, a]);
            if (supabase) await supabase.from('appointments').upsert(a);
          }} 
          onUpdateAppointments={setAppointments} 
          onNavigateToPatient={id => { setSelectedPatientId(id); setActiveTab('patients'); }}
          initialPatientId={autoOpenAgendaWithPatient}
          onModalClose={() => setAutoOpenAgendaWithPatient(null)}
        />
      )}
      
      {activeTab === 'billing' && (
        <BillingManager 
          treatments={treatments} patients={patients} fiscalData={fiscalData} 
          clients={clients} manualInvoices={manualInvoices} nextInvoiceNumber={nextInvoiceNumber}
          onAddManualInvoice={async (inv) => {
            setManualInvoices(prev => [...prev, inv]);
            setNextInvoiceNumber(prev => prev + 1);
            if (supabase) await supabase.from('manual_invoices').upsert(inv);
          }}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsManager 
          fiscalData={fiscalData} 
          onSaveFiscal={async (fd) => {
            setFiscalData(fd);
            if (supabase) try { await supabase.from('fiscal_data').upsert({ ...fd, id: 'SINGLE_CLINIC' }); } catch(e){}
          }} 
          insurances={insurances} 
          onSaveInsurance={async (ins) => {
            setInsurances(prev => {
              const exists = prev.find(x => x.id === ins.id);
              return exists ? prev.map(x => x.id === ins.id ? ins : x) : [...prev, ins];
            });
            if (supabase) await supabase.from('insurances').upsert(ins);
          }}
          clients={clients}
          onSaveClient={async (cli) => {
            setClients(prev => {
              const exists = prev.find(x => x.id === cli.id);
              return exists ? prev.map(x => x.id === cli.id ? cli : x) : [...prev, cli];
            });
            if (supabase) await supabase.from('clients').upsert(cli);
          }}
        />
      )}
    </Layout>
  );
};

const KPIBox = ({ label, value, color }: any) => (
  <div className={`sap-card p-4 border-l-4 ${color} bg-white shadow-sm hover:translate-y-[-2px] transition-transform`}>
    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</h4>
    <p className="text-xl font-black text-gray-800">{value}</p>
  </div>
);

export default App;
