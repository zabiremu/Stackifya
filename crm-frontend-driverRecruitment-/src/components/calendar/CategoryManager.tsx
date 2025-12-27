import React from 'react';
import { EventCategory } from '../../types/calendar';

interface CategoryManagerProps {
  categories: EventCategory[];
  onAddCategory: () => void;
  onEditCategory: (category: EventCategory) => void;
  onDeleteCategory: (id: string) => void;
}

/**
 * Category Management component for CRUD operations on event categories
 * Displays color-coded category cards with edit/delete actions
 * TODO: Connect to backend API for persistent storage
 */
const CategoryManager: React.FC<CategoryManagerProps> = ({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}) => {
  const isHexColor = (color: string) => color?.startsWith('#');
  const hexToRgba = (hex: string, alpha = 0.12) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };
  const getColorClasses = (color: string) => {
    const colorMap: Record<string, { bg: string; text: string }> = {
      danger: {
        bg: 'bg-red-100 dark:bg-red-900/20',
        text: 'text-red-600 dark:text-red-400',
      },
      success: {
        bg: 'bg-green-100 dark:bg-green-900/20',
        text: 'text-green-600 dark:text-green-400',
      },
      primary: {
        bg: 'bg-blue-100 dark:bg-blue-900/20',
        text: 'text-blue-600 dark:text-blue-400',
      },
      warning: {
        bg: 'bg-amber-100 dark:bg-amber-900/20',
        text: 'text-amber-600 dark:text-amber-400',
      },
    };
    return colorMap[color.toLowerCase()] || colorMap.primary;
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete category "${name}"? Events will not be deleted.`)) {
      onDeleteCategory(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Category Management
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Organize your events with color-coded categories
          </p>
        </div>
        <button
          onClick={onAddCategory}
          className="flex items-center gap-2 rounded-lg bg-[#ff9a17] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#d48115]"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Category
        </button>
      </div>

      {/* Categories Grid */}
      {categories.length === 0 ? (
        <div className="col-span-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 p-12 dark:border-gray-700">
          <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-800">
            <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            No categories yet
          </p>
          <button
            onClick={onAddCategory}
            className="mt-4 rounded-lg bg-[#ff9a17] px-4 py-2 text-sm font-medium text-white hover:bg-[#d48115]"
          >
            Create Your First Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const colors = getColorClasses(category.color);
            const custom = isHexColor(category.color);
            const bgTint = custom ? hexToRgba(category.color, 0.15) : undefined;
            
            return (
              <div
                key={category.id}
                className="group rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03]"
              >
                <div className="flex items-start gap-4">
                  {/* Color Indicator */}
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${custom ? '' : colors.bg}`}
                    style={custom ? { backgroundColor: bgTint } : undefined}
                  >
                    <div
                      className={`h-6 w-6 rounded-full ${custom ? '' : colors.text.replace('text-', 'bg-')}`}
                      style={custom ? { backgroundColor: category.color } : undefined}
                    />
                  </div>
                  
                  {/* Category Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate dark:text-white">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-1 text-sm text-gray-500 line-clamp-2 dark:text-gray-400">
                        {category.description}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${custom ? '' : `${colors.bg} ${colors.text}`}`}
                        style={custom ? { backgroundColor: bgTint, color: category.color } : undefined}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${custom ? '' : colors.text.replace('text-', 'bg-')}`}
                          style={custom ? { backgroundColor: category.color } : undefined}
                        />
                        {category.color}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons - Show on hover */}
                <div className="mt-4 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => onEditCategory(category)}
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    <svg className="h-4 w-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(category.id, category.name)}
                    className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                  >
                    <svg className="h-4 w-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Help Text */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/20">
        <div className="flex gap-3">
          <svg className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
              About Categories
            </p>
            <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
              Categories help you organize events by type. Each category has a unique color that will be displayed on the calendar. Deleting a category will not delete associated events.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryManager;

