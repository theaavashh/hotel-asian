'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';

import AdminLayout from '../../components/AdminLayout';
import { Breadcrumbs } from '../../components/Breadcrumbs';

interface AboutUsFormData {
  title: string;
  content: string;
  isActive: boolean;
}

const validationSchema = yup.object({
  title: yup.string().required('Title is required'),
  content: yup.string().required('Content is required'),
  isActive: yup.boolean().required()
});

export default function AboutUsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [existingData, setExistingData] = useState<AboutUsFormData | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<AboutUsFormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      title: '',
      content: '',
      isActive: true
    }
  });

  const isActive = watch('isActive');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify']
      }),
      Underline
    ],
    content: '',
    onUpdate: ({ editor }) => {
      setValue('content', editor.getHTML());
    },
    immediatelyRender: false
  });

  useEffect(() => {
    fetchExistingData();
  }, []);

  const fetchExistingData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch('/api/about-us/admin', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data) {
          setExistingData(result.data);
          setValue('title', result.data.title);
          setValue('content', result.data.content);
          setValue('isActive', result.data.isActive);
          
          if (editor && result.data.content) {
            editor.commands.setContent(result.data.content);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching about us data:', error);
    }
  };

  const onSubmit = async (data: AboutUsFormData) => {
    setIsLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setMessage('Authentication required');
        return;
      }

      const response = await fetch('/api/about-us', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        const result = await response.json();
        setMessage('About Us content saved successfully!');
        setExistingData(result.data);
      } else {
        const error = await response.json();
        setMessage(error.error || 'Failed to save content');
      }
    } catch (error) {
      setMessage('An error occurred while saving');
      console.error('Error saving about us:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBold = () => editor?.chain().focus().toggleBold().run();
  const handleItalic = () => editor?.chain().focus().toggleItalic().run();
  const handleUnderline = () => editor?.chain().focus().toggleUnderline().run();
  const handleStrike = () => editor?.chain().focus().toggleStrike().run();
  const handleHeading1 = () => editor?.chain().focus().toggleHeading({ level: 1 }).run();
  const handleHeading2 = () => editor?.chain().focus().toggleHeading({ level: 2 }).run();
  const handleHeading3 = () => editor?.chain().focus().toggleHeading({ level: 3 }).run();
  const handleBulletList = () => editor?.chain().focus().toggleBulletList().run();
  const handleOrderedList = () => editor?.chain().focus().toggleOrderedList().run();
  const handleBlockquote = () => editor?.chain().focus().toggleBlockquote().run();
  const handleCode = () => editor?.chain().focus().toggleCode().run();
  const handleAlignLeft = () => editor?.chain().focus().setTextAlign('left').run();
  const handleAlignCenter = () => editor?.chain().focus().setTextAlign('center').run();
  const handleAlignRight = () => editor?.chain().focus().setTextAlign('right').run();
  const handleAlignJustify = () => editor?.chain().focus().setTextAlign('justify').run();

  if (!editor) {
    return <div>Loading editor...</div>;
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <Breadcrumbs 
          items={[
            { label: 'Dashboard', href: '/dashboard' },
            { label: 'About Us', href: '/about-us' }
          ]} 
        />
        
        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">About Us Management</h1>
          <p className="text-gray-600 mb-6">
            Manage the content that appears on the About Us page in the frontend.
          </p>

          {message && (
            <div className={`p-4 mb-6 rounded-md ${
              message.includes('successfully') 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Title Field */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Page Title *
              </label>
              <input
                type="text"
                id="title"
                {...register('title')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter page title"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Active Status */}
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                {...register('isActive')}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                Publish this content on the frontend
              </label>
            </div>

            {/* Rich Text Editor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              
              {/* Editor Toolbar */}
              <div className="border border-gray-300 rounded-t-md bg-gray-50 p-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleBold}
                  className={`p-2 rounded ${editor.isActive('bold') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Bold"
                >
                  <strong>B</strong>
                </button>
                <button
                  type="button"
                  onClick={handleItalic}
                  className={`p-2 rounded ${editor.isActive('italic') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Italic"
                >
                  <em>I</em>
                </button>
                <button
                  type="button"
                  onClick={handleUnderline}
                  className={`p-2 rounded ${editor.isActive('underline') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Underline"
                >
                  <u>U</u>
                </button>
                <button
                  type="button"
                  onClick={handleStrike}
                  className={`p-2 rounded ${editor.isActive('strike') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Strikethrough"
                >
                  <s>S</s>
                </button>
                
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                
                <button
                  type="button"
                  onClick={handleHeading1}
                  className={`p-2 rounded ${editor.isActive('heading', { level: 1 }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Heading 1"
                >
                  H1
                </button>
                <button
                  type="button"
                  onClick={handleHeading2}
                  className={`p-2 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Heading 2"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={handleHeading3}
                  className={`p-2 rounded ${editor.isActive('heading', { level: 3 }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Heading 3"
                >
                  H3
                </button>
                
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                
                <button
                  type="button"
                  onClick={handleBulletList}
                  className={`p-2 rounded ${editor.isActive('bulletList') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Bullet List"
                >
                  •
                </button>
                <button
                  type="button"
                  onClick={handleOrderedList}
                  className={`p-2 rounded ${editor.isActive('orderedList') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Numbered List"
                >
                  1.
                </button>
                <button
                  type="button"
                  onClick={handleBlockquote}
                  className={`p-2 rounded ${editor.isActive('blockquote') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Quote"
                >
                  "
                </button>
                <button
                  type="button"
                  onClick={handleCode}
                  className={`p-2 rounded ${editor.isActive('code') ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Code"
                >
                  &lt;/&gt;
                </button>
                
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                
                <button
                  type="button"
                  onClick={handleAlignLeft}
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'left' }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Align Left"
                >
                  ⬅
                </button>
                <button
                  type="button"
                  onClick={handleAlignCenter}
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'center' }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Align Center"
                >
                  ↔
                </button>
                <button
                  type="button"
                  onClick={handleAlignRight}
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'right' }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Align Right"
                >
                  ➡
                </button>
                <button
                  type="button"
                  onClick={handleAlignJustify}
                  className={`p-2 rounded ${editor.isActive({ textAlign: 'justify' }) ? 'bg-blue-200' : 'hover:bg-gray-200'}`}
                  title="Justify"
                >
                  ⬌
                </button>
              </div>
              
              {/* Editor Content */}
              <div className="border border-gray-300 rounded-b-md">
                <EditorContent 
                  editor={editor} 
                  className="prose max-w-none p-4 min-h-[400px] focus:outline-none"
                />
              </div>
              
              {errors.content && (
                <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save Content'}
              </button>
            </div>
          </form>

          {/* Preview Section */}
          {existingData && (
            <div className="mt-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Content Preview</h3>
              <div className="bg-white p-4 rounded border">
                <h2 className="text-xl font-bold mb-2">{existingData.title}</h2>
                <div 
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: existingData.content }}
                />
                <div className="mt-4 text-sm text-gray-500">
                  Status: {existingData.isActive ? 'Published' : 'Draft'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
