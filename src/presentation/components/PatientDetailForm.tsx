import type { ClinicalRecord } from '../../core/entities/ClinicalRecord';
import type { ReactNode } from 'react';

const fieldClassName =
  'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition';
const readOnlyFieldClassName =
  'w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-600';

const SectionCard = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="bg-white shadow-md rounded-xl p-6 border border-gray-100">
    <h2 className="text-xl font-semibold text-gray-800 border-l-4 border-primary pl-3 mb-4">
      {title}
    </h2>
    {children}
  </div>
);

const TextField = ({
  label,
  value,
  onChange,
  type = 'text',
  readOnly = false,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: 'text' | 'number';
  readOnly?: boolean;
}) => (
  <div>
    <label className="block text-gray-700 text-sm font-medium mb-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      readOnly={readOnly}
      className={readOnly ? readOnlyFieldClassName : fieldClassName}
    />
  </div>
);

const NumericField = ({
  label,
  value,
  onChange,
  step = '0.1',
  readOnly = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: string;
  readOnly?: boolean;
}) => (
  <div>
    <label className="block text-gray-700 text-sm font-medium mb-1">{label}</label>
    <input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      readOnly={readOnly}
      className={readOnly ? readOnlyFieldClassName : fieldClassName}
    />
  </div>
);

const TextareaField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => (
  <div>
    <label className="block text-gray-700 text-sm font-medium mb-1">{label}</label>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={2}
      className={fieldClassName}
    />
  </div>
);

const CheckboxField = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <label className="flex items-center gap-2 cursor-pointer">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 text-primary focus:ring-primary rounded border-gray-300"
    />
    <span className="text-gray-700">{label}</span>
  </label>
);

export type CreateClinicalRecordPayload = Omit<ClinicalRecord, 'id' | 'createdAt' | 'updatedAt'>;

const createDefaultClinicalRecord = (patientId: string): CreateClinicalRecordPayload => ({
  patientId,
  occupation: '',
  education: '',
  maritalStatus: '',
  physicalActivity: '',
  familyDiabetes: false,
  familyHypertension: false,
  familyObesity: false,
  familyCancer: false,
  currentDiseases: '',
  surgeries: '',
  hospitalizations: '',
  allergies: '',
  weight: 0,
  height: 0,
  waistCircumference: 0,
  hipCircumference: 0,
  armCircumference: 0,
  wristCircumference: 0,
  skinfolds: 0,
  bodyFatPercentage: 0,
  visceralFat: 0,
  bmi: 0,
  bmiClassification: '',
  get: 0,
  tmb: 0,
  recommendedWater: 0,
  recommendedProtein: 0,
});

export const NoRecordFallback = ({
  patientId,
  onCreate,
  isCreating,
}: {
  patientId: string;
  onCreate: (record: CreateClinicalRecordPayload) => void;
  isCreating: boolean;
}) => (
  <div className="p-4">
    <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3 mb-4">
      Historia Clínica
    </h1>
    <p className="text-gray-600 mb-4">No hay historia clínica para este paciente.</p>
    <button
      onClick={() => onCreate(createDefaultClinicalRecord(patientId))}
      disabled={isCreating}
      className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-xl shadow-sm transition disabled:opacity-50"
    >
      {isCreating ? 'Creando...' : 'Crear nueva historia clínica'}
    </button>
  </div>
);

export interface PatientInfo {
  name: string;
  age: number;
  gender: string;
}

interface PatientDetailRecordFormProps {
  record: ClinicalRecord;
  onChange: (field: keyof ClinicalRecord, value: string | number | boolean) => void;
  isSaving: boolean;
  onSave: () => void;
  onRecalculate: () => void;
  patientInfo: PatientInfo;
}

export const PatientDetailRecordForm = ({
  record,
  onChange,
  isSaving,
  onSave,
  onRecalculate,
  patientInfo,
}: PatientDetailRecordFormProps) => (
  <div className="p-4 space-y-6 max-w-5xl mx-auto">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3">
          Historia Clínica
        </h1>
        <p className="text-sm text-gray-500 mt-1 pl-3">
          {patientInfo.name} · {patientInfo.age} años · {patientInfo.gender}
        </p>
      </div>
      <button
        onClick={onSave}
        disabled={isSaving}
        className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-xl shadow-sm transition disabled:opacity-50"
      >
        {isSaving ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </div>

    {isSaving && <div className="text-primary text-sm">Guardando cambios...</div>}

    <SectionCard title="Datos Generales">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TextField
          label="Ocupación"
          value={record.occupation}
          onChange={(val) => onChange('occupation', val)}
        />
        <TextField
          label="Escolaridad"
          value={record.education}
          onChange={(val) => onChange('education', val)}
        />
        <TextField
          label="Estado civil"
          value={record.maritalStatus}
          onChange={(val) => onChange('maritalStatus', val)}
        />
        <TextField
          label="Actividad física"
          value={record.physicalActivity}
          onChange={(val) => onChange('physicalActivity', val)}
        />
      </div>
    </SectionCard>

    <SectionCard title="Antecedentes heredofamiliares">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <CheckboxField
          label="Diabetes"
          checked={record.familyDiabetes}
          onChange={(val) => onChange('familyDiabetes', val)}
        />
        <CheckboxField
          label="Hipertensión"
          checked={record.familyHypertension}
          onChange={(val) => onChange('familyHypertension', val)}
        />
        <CheckboxField
          label="Obesidad"
          checked={record.familyObesity}
          onChange={(val) => onChange('familyObesity', val)}
        />
        <CheckboxField
          label="Cáncer"
          checked={record.familyCancer}
          onChange={(val) => onChange('familyCancer', val)}
        />
      </div>
    </SectionCard>

    <SectionCard title="Antecedentes patológicos personales">
      <div className="space-y-3">
        <TextareaField
          label="Enfermedades actuales"
          value={record.currentDiseases}
          onChange={(val) => onChange('currentDiseases', val)}
        />
        <TextareaField
          label="Cirugías"
          value={record.surgeries}
          onChange={(val) => onChange('surgeries', val)}
        />
        <TextareaField
          label="Hospitalizaciones"
          value={record.hospitalizations}
          onChange={(val) => onChange('hospitalizations', val)}
        />
        <TextareaField
          label="Alergias e intolerancias"
          value={record.allergies}
          onChange={(val) => onChange('allergies', val)}
        />
      </div>
    </SectionCard>

    <SectionCard title="Mediciones corporales">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumericField
          label="Peso (kg)"
          value={record.weight}
          onChange={(val) => onChange('weight', val)}
        />
        <NumericField
          label="Estatura (m)"
          value={record.height}
          step="0.01"
          onChange={(val) => onChange('height', val)}
        />
        <NumericField
          label="Circunferencia cintura (cm)"
          value={record.waistCircumference}
          onChange={(val) => onChange('waistCircumference', val)}
        />
        <NumericField
          label="Circunferencia cadera (cm)"
          value={record.hipCircumference}
          onChange={(val) => onChange('hipCircumference', val)}
        />
        <NumericField
          label="Circunferencia brazo (cm)"
          value={record.armCircumference}
          onChange={(val) => onChange('armCircumference', val)}
        />
        <NumericField
          label="Circunferencia muñeca (cm)"
          value={record.wristCircumference}
          onChange={(val) => onChange('wristCircumference', val)}
        />
        <NumericField
          label="Pliegues cutáneos (mm)"
          value={record.skinfolds}
          onChange={(val) => onChange('skinfolds', val)}
        />
        <NumericField
          label="% Grasa corporal"
          value={record.bodyFatPercentage}
          onChange={(val) => onChange('bodyFatPercentage', val)}
        />
        <NumericField
          label="Grasa visceral"
          value={record.visceralFat}
          onChange={(val) => onChange('visceralFat', val)}
        />
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Resultados automáticos</h3>
          <button
            type="button"
            onClick={onRecalculate}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm shadow-sm transition"
          >
            Recalcular métricas
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NumericField label="IMC" value={record.bmi} onChange={() => {}} readOnly />
          <TextField
            label="Clasificación IMC"
            value={record.bmiClassification}
            onChange={() => {}}
            readOnly
          />
          <NumericField label="TMB (kcal/día)" value={record.tmb} onChange={() => {}} readOnly />
          <NumericField label="GET (kcal/día)" value={record.get} onChange={() => {}} readOnly />
          <NumericField
            label="Agua recomendada (ml/día)"
            value={record.recommendedWater}
            onChange={() => {}}
            readOnly
          />
          <NumericField
            label="Proteína diaria (g)"
            value={record.recommendedProtein}
            onChange={() => {}}
            readOnly
          />
        </div>
      </div>
    </SectionCard>
  </div>
);
