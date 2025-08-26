'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Plus, Edit, Trash2, Eye, Save, X, Upload, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../../components/AdminLayout';

// TipTap Rich Text Editor
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Color from '@tiptap/extension-color';
import TextStyle from '@tiptap/extension-text-style';

const schema = yup.object({
  title: yup.string().required('Title is required'),
  excerpt: yup.string().required('Excerpt is required'),
  metaTitle: yup.string(),
  metaDescription: yup.string(),
  tags: yup.string(),
  status: yup.string().required('Status is required'),
});

type BlogFormData = yup.InferType<typeof schema>;

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  tags: string[];
  metaTitle?: string;
  metaDescription?: string;
  publishedAt?: string;
  createdAt: string;
  author: {
    firstName: string;
    lastName: string;
  };
}

const BlogPage = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isMounted, setIsMounted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BlogFormData>({
    resolver: yupResolver(schema),
  });

  // TipTap Editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({
        openOnClick: false,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
      Color,
      TextStyle,
    ],
    content: '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      // Content is automatically updated in the form
    },
  });

  useEffect(() => {
    setIsMounted(true);
    fetchBlogs();
  }, []);

  // Handle setting editor content when editing a blog and editor is ready
  useEffect(() => {
    if (editingBlog && editor && isMounted) {
      editor.commands.setContent(editingBlog.content);
    }
  }, [editingBlog, editor, isMounted]);

  const fetchBlogs = async () => {
    try {
      const response = await fetch('/api/blogs', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setBlogs(data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch blogs');
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleCreateBlog = async (data: BlogFormData) => {
    if (!editor?.getHTML()) {
      toast.error('Blog content is required');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('excerpt', data.excerpt);
      formData.append('content', editor.getHTML());
      formData.append('tags', data.tags);
      formData.append('metaTitle', data.metaTitle || '');
      formData.append('metaDescription', data.metaDescription || '');
      formData.append('status', data.status);

      if (selectedFile) {
        formData.append('featuredImage', selectedFile);
      }

      const response = await fetch('/api/blogs', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Blog created successfully');
        reset();
        
        if (editor && isMounted) {
          editor.commands.setContent('');
        }
        
        setSelectedFile(null);
        setPreviewUrl('');
        setIsModalOpen(false);
        fetchBlogs();
      } else {
        toast.error(result.error || 'Failed to create blog');
      }
    } catch (error) {
      toast.error('Failed to create blog');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateBlog = async (data: BlogFormData) => {
    if (!editingBlog || !editor?.getHTML()) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('excerpt', data.excerpt);
      formData.append('content', editor.getHTML());
      formData.append('tags', data.tags);
      formData.append('metaTitle', data.metaTitle || '');
      formData.append('metaDescription', data.metaDescription || '');
      formData.append('status', data.status);

      if (selectedFile) {
        formData.append('featuredImage', selectedFile);
      }

      const response = await fetch(`/api/blogs/${editingBlog.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Blog updated successfully');
        reset();
        
        if (editor && isMounted) {
          editor.commands.setContent('');
        }
        
        setSelectedFile(null);
        setPreviewUrl('');
        setEditingBlog(null);
        setIsModalOpen(false);
        fetchBlogs();
      } else {
        toast.error(result.error || 'Failed to update blog');
      }
    } catch (error) {
      toast.error('Failed to update blog');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;

    try {
      const response = await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Blog deleted successfully');
        fetchBlogs();
      } else {
        toast.error(result.error || 'Failed to delete blog');
      }
    } catch (error) {
      toast.error('Failed to delete blog');
    }
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setValue('title', blog.title);
    setValue('excerpt', blog.excerpt);
    setValue('tags', blog.tags.join(', '));
    setValue('metaTitle', blog.metaTitle || '');
    setValue('metaDescription', blog.metaDescription || '');
    setValue('status', blog.status);
    
    // Wait for editor to be ready before setting content
    if (editor && isMounted) {
      editor.commands.setContent(blog.content);
    }
    
    setPreviewUrl(blog.featuredImage ? `/api/uploads/blogs/${blog.featuredImage}` : '');
    setIsModalOpen(true);
  };

  const handleNewBlog = () => {
    setEditingBlog(null);
    reset();
    if (editor && isMounted) {
      editor.commands.setContent('');
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBlog(null);
    reset();
    
    if (editor && isMounted) {
      editor.commands.setContent('');
    }
    
    setSelectedFile(null);
    setPreviewUrl('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return 'bg-green-100 text-green-800';
      case 'DRAFT':
        return 'bg-yellow-100 text-yellow-800';
      case 'ARCHIVED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
         <AdminLayout>
       <div className="p-6">
         {/* Breadcrumbs */}
         <nav className="flex mb-6" aria-label="Breadcrumb">
           <ol className="inline-flex items-center space-x-1 md:space-x-3">
             <li className="inline-flex items-center">
               <a href="/dashboard" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                 <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                   <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
                 </svg>
                 Dashboard
               </a>
             </li>
             <li>
               <div className="flex items-center">
                 <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                   <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                 </svg>
                 <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Blog Management</span>
               </div>
             </li>
           </ol>
         </nav>

         <div className="flex justify-between items-center mb-6">
           <h1 className="text-2xl font-bold text-gray-900">Blog Management</h1>
           <button
             onClick={handleNewBlog}
             className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
           >
             <Plus className="w-4 h-4" />
             New Blog
           </button>
         </div>

        {/* Blogs List */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">All Blogs</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Blog
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Author
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {blog.featuredImage && (
                          <img
                            className="h-12 w-12 rounded-lg object-cover mr-4"
                            src={`/api/uploads/blogs/${blog.featuredImage}`}
                            alt={blog.title}
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{blog.title}</div>
                          <div className="text-sm text-gray-500">{blog.excerpt}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(blog.status)}`}>
                        {blog.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {blog.author.firstName} {blog.author.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(blog.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(blog)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBlog(blog.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {blogs.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No blogs</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new blog post.</p>
              <div className="mt-6">
                <button
                  onClick={handleNewBlog}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="-ml-1 mr-2 h-5 w-5" />
                  New Blog
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Form */}
        <AnimatePresence>
          {isModalOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50"
                onClick={handleCloseModal}
              />
              
              {/* Modal */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed right-0 top-1/2 transform -translate-y-1/2 h-[90vh] w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto rounded-l-lg"
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-6">
                                         <h2 className="text-2xl font-bold text-black">
                       {editingBlog ? 'Edit Blog' : 'Create New Blog'}
                     </h2>
                                         <button
                       onClick={handleCloseModal}
                       className="p-2 text-gray-500 hover:text-black rounded-lg hover:bg-gray-100 transition-colors"
                     >
                       <X className="w-6 h-6" />
                     </button>
                  </div>

                  <form onSubmit={handleSubmit(editingBlog ? handleUpdateBlog : handleCreateBlog)}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                                                 <label className="block text-sm font-medium text-black mb-2">
                           Title *
                         </label>
                                                 <input
                           {...register('title')}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                           placeholder="Enter blog title"
                         />
                        {errors.title && (
                          <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-white mb-2">
                          Status *
                        </label>
                                                 <select
                           {...register('status')}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black"
                         >
                          <option value="DRAFT">Draft</option>
                          <option value="PUBLISHED">Published</option>
                          <option value="ARCHIVED">Archived</option>
                        </select>
                        {errors.status && (
                          <p className="text-red-400 text-sm mt-1">{errors.status.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                                             <label className="block text-sm font-medium text-black mb-2">
                         Excerpt *
                       </label>
                       <textarea
                         {...register('excerpt')}
                         rows={3}
                         className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                         placeholder="Enter blog excerpt"
                       />
                      {errors.excerpt && (
                        <p className="text-red-400 text-sm mt-1">{errors.excerpt.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                                                 <label className="block text-sm font-medium text-black mb-2">
                           Tags
                         </label>
                         <input
                           {...register('tags')}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                           placeholder="Enter tags separated by commas"
                         />
                       </div>

                       <div>
                         <label className="block text-sm font-medium text-black mb-2">
                           Featured Image
                         </label>
                         <input
                           type="file"
                           accept="image/*"
                           onChange={handleFileSelect}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black file:bg-blue-600 file:text-white file:border-0 file:px-3 file:py-1 file:rounded file:mr-2"
                         />
                      </div>
                    </div>

                    {previewUrl && (
                      <div className="mb-4">
                                                 <label className="block text-sm font-medium text-black mb-2">
                           Image Preview
                         </label>
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-32 h-32 object-cover rounded-md border border-gray-600"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                                                 <label className="block text-sm font-medium text-black mb-2">
                           Meta Title
                         </label>
                         <input
                           {...register('metaTitle')}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                           placeholder="Enter meta title for SEO"
                         />
                       </div>

                       <div>
                         <label className="block text-sm font-medium text-black mb-2">
                           Meta Description
                         </label>
                         <input
                           {...register('metaDescription')}
                           className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-black placeholder-gray-500"
                           placeholder="Enter meta description for SEO"
                         />
                      </div>
                    </div>

                    <div className="mb-6">
                                             <label className="block text-sm font-medium text-black mb-2">
                         Content *
                       </label>
                      {isMounted && editor ? (
                                                 <div className="border border-gray-300 rounded-md">
                           {/* Toolbar */}
                           <div className="border-b border-gray-300 p-2 bg-gray-100 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleBold().run()}
                                                             className={`p-2 rounded text-black ${editor?.isActive('bold') ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}
                            >
                              <strong>B</strong>
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleItalic().run()}
                              className={`p-2 rounded text-white ${editor?.isActive('italic') ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              <em>I</em>
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleUnderline().run()}
                              className={`p-2 rounded text-white ${editor?.isActive('underline') ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              <u>U</u>
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().setParagraph().run()}
                              className={`p-2 rounded text-white ${editor?.isActive('paragraph') ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              P
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                              className={`p-2 rounded text-white ${editor?.isActive('heading', { level: 1 }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              H1
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                              className={`p-2 rounded text-white ${editor?.isActive('heading', { level: 2 }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              H2
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                              className={`p-2 rounded text-white ${editor?.isActive('heading', { level: 3 }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              H3
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleBulletList().run()}
                              className={`p-2 rounded text-white ${editor?.isActive('bulletList') ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              •
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                              className={`p-2 rounded text-white ${editor?.isActive('orderedList') ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              1.
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().setTextAlign('left').run()}
                              className={`p-2 rounded text-white ${editor?.isActive({ textAlign: 'left' }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().setTextAlign('center').run()}
                              className={`p-2 rounded text-white ${editor?.isActive({ textAlign: 'center' }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              ↔
                            </button>
                            <button
                              type="button"
                              onClick={() => editor?.chain().focus().setTextAlign('right').run()}
                              className={`p-2 rounded text-white ${editor?.isActive({ textAlign: 'right' }) ? 'bg-blue-600' : 'hover:bg-gray-600'}`}
                            >
                              →
                            </button>
                          </div>
                          
                          {/* Editor */}
                                                     <EditorContent
                             editor={editor}
                             className="p-4 min-h-[300px] prose max-w-none bg-white text-black"
                           />
                        </div>
                      ) : (
                                                 <div className="border border-gray-300 rounded-md p-4 min-h-[300px] bg-white flex items-center justify-center">
                           <div className="text-gray-500">Loading editor...</div>
                         </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md flex items-center gap-2 disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {isLoading ? 'Saving...' : editingBlog ? 'Update Blog' : 'Create Blog'}
                      </button>
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  );
};

export default BlogPage;
