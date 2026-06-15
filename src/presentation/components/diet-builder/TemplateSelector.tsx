interface Template {
  name: string;
  description: string;
  calories: number;
}

interface TemplateSelectorProps {
  templates: Template[];
  onSelect: (template: Template) => void;
}

const TemplateSelector = ({ templates, onSelect }: TemplateSelectorProps) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
    <h2 className="text-md font-semibold text-gray-700 mb-3">📋 Plantillas</h2>
    <div className="space-y-3">
      {templates.map((template) => (
        <button
          key={template.name}
          onClick={() => onSelect(template)}
          className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-primary hover:bg-primary-light transition"
        >
          <div className="font-medium text-gray-800">{template.name}</div>
          <div className="text-xs text-gray-500 mt-1 line-clamp-2">{template.description}</div>
          <div className="mt-2 text-xs bg-gray-100 inline-block px-2 py-0.5 rounded">
            {template.calories} kcal
          </div>
        </button>
      ))}
    </div>
  </div>
);

export default TemplateSelector;
