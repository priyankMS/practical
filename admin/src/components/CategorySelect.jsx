import Select from 'react-select'

export default function CategorySelect({ id, categories, value, onChange, placeholder, isLoading, invalid, onBlur }) {
  const options = categories.map((category) => ({ value: category.id, label: category.name }))
  const selected = options.filter((option) => value.includes(option.value))

  return (
    <Select
      inputId={id}
      isMulti
      closeMenuOnSelect={false}
      options={options}
      value={selected}
      isLoading={isLoading}
      placeholder={placeholder}
      onBlur={onBlur}
      onChange={(items) => onChange(items.map((item) => item.value))}
      classNamePrefix="select"
      menuPortalTarget={document.body}
      styles={{
        menuPortal: (base) => ({ ...base, zIndex: 100 }),
        control: (base, state) => ({
          ...base,
          minHeight: 40,
          borderColor: invalid ? '#dc2626' : state.isFocused ? '#4f46e5' : '#d1d5db',
          boxShadow: state.isFocused ? `0 0 0 1px ${invalid ? '#dc2626' : '#4f46e5'}` : 'none',
          '&:hover': { borderColor: invalid ? '#dc2626' : '#4f46e5' },
        }),
        multiValue: (base) => ({ ...base, backgroundColor: '#eef2ff', borderRadius: 999 }),
        multiValueLabel: (base) => ({ ...base, color: '#3730a3', paddingLeft: 10 }),
        multiValueRemove: (base) => ({ ...base, borderRadius: 999, ':hover': { backgroundColor: '#c7d2fe', color: '#3730a3' } }),
      }}
    />
  )
}
