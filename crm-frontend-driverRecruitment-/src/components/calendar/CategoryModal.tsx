import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/modal';
import { EventCategory } from '../../types/calendar';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Omit<EventCategory, 'id' | 'createdAt'>) => void;
  category?: EventCategory | null;
  isEditing: boolean;
}

/**
 * Modal for creating and editing event categories
 * Includes color picker with predefined options matching the existing design system
 */
const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  category,
  isEditing,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('Primary');
  const [colorHex, setColorHex] = useState('#ff9a17');

  const colorOptions = {
    Danger: 'danger',
    Success: 'success',
    Primary: 'primary',
    Warning: 'warning',
    Custom: 'custom',
  };

  useEffect(() => {
    if (category) {
      setName(category.name);
      setDescription(category.description || '');
      // Map color back to display format (named or hex)
      if (category.color?.startsWith('#')) {
        setColor('Custom');
        setColorHex(category.color);
      } else {
        const colorKey = Object.entries(colorOptions).find(
          ([_, value]) => value.toLowerCase() === category.color.toLowerCase()
        )?.[0] || 'Primary';
        setColor(colorKey);
      }
    } else {
      setName('');
      setDescription('');
      setColor('Primary');
      setColorHex('#ff9a17');
    }
  }, [category, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Please enter a category name');
      return;
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      color:
        colorOptions[color as keyof typeof colorOptions] === 'custom'
          ? colorHex
          : colorOptions[color as keyof typeof colorOptions],
    });

    // Reset form
    setName('');
    setDescription('');
    setColor('Primary');
    setColorHex('#ff9a17');
  };

  const getColorClasses = (colorValue: string) => {
    const colorMap: Record<string, { bg: string; border: string }> = {
      danger: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        border: 'border-red-500',
      },
      success: {
        bg: 'bg-green-100 dark:bg-green-900/20',
        border: 'border-green-500',
      },
      primary: {
        bg: 'bg-blue-100 dark:bg-blue-900/20',
        border: 'border-blue-500',
      },
      warning: {
        bg: 'bg-amber-100 dark:bg-amber-900/20',
        border: 'border-amber-500',
      },
    };
    return colorMap[colorValue.toLowerCase()] || colorMap.primary;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-2xl p-6 lg:p-8">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            {isEditing ? 'Edit Category' : 'Create New Category'}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {isEditing
              ? 'Update category details and color'
              : 'Add a new category to organize your events'}
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          {/* Category Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Team Meeting, Client Call, Personal"
              className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Add a brief description for this category..."
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
            />
          </div>

          {/* Color Picker */}
          <div>
            <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Category Color <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.entries(colorOptions).map(([key, value]) => {
                const colors = getColorClasses(value);
                const isSelected = color === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColor(key)}
                    className={`flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all ${
                      isSelected
                        ? 'border-gray-900 dark:border-white shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                    }`}
                  >
                    {value === 'custom' ? (
                      <div
                        className="h-8 w-8 rounded-full border-2"
                        style={{ backgroundColor: colorHex, borderColor: colorHex }}
                      />
                    ) : (
                      <div className={`h-8 w-8 rounded-full ${colors.bg} ${colors.border} border-2`} />
                    )}
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                      {key}
                    </span>
                    {isSelected && (
                      <svg className="h-4 w-4 text-[#ff9a17]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
            {colorOptions[color as keyof typeof colorOptions] === 'custom' && (
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="h-10 w-16 cursor-pointer rounded-md border border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900"
                />
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  placeholder="#ff9a17"
                  className="h-10 w-40 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500"
                />
              </div>
            )}
          </div>

          {/* Preview */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-400">
              Preview
            </label>
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  colorOptions[color as keyof typeof colorOptions] === 'custom'
                    ? ''
                    : getColorClasses(colorOptions[color as keyof typeof colorOptions]).bg
                }`}
                style={
                  colorOptions[color as keyof typeof colorOptions] === 'custom'
                    ? { backgroundColor: `${colorHex}20` }
                    : undefined
                }
              >
                <div
                  className={`h-5 w-5 rounded-full ${
                    colorOptions[color as keyof typeof colorOptions] === 'custom'
                      ? ''
                      : getColorClasses(colorOptions[color as keyof typeof colorOptions]).border
                  } border-2 bg-white dark:bg-gray-800`}
                  style={
                    colorOptions[color as keyof typeof colorOptions] === 'custom'
                      ? { borderColor: colorHex }
                      : undefined
                  }
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white">
                  {name || 'Category Name'}
                </p>
                {description && (
                  <p className="text-sm text-gray-500 truncate dark:text-gray-400">
                    {description}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            type="button"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            type="button"
            disabled={!name.trim()}
            className="rounded-lg bg-[#ff9a17] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#d48115] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isEditing ? 'Update Category' : 'Create Category'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CategoryModal;

