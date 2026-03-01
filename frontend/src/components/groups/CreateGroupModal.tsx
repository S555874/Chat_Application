import React, { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../api/axios';
import { useChat } from '../../hooks';
import toast from 'react-hot-toast';
import { User } from '../../types';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ isOpen, onClose }) => {
  const { fetchConversations } = useChat();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/users/search?q=${query}`);
      if (data.success) {
        setSearchResults(
          data.data.users.filter(
            (u: User) => !selectedMembers.find((m) => m._id === u._id)
          )
        );
      }
    } catch {
      // Silent fail
    }
  };

  const toggleMember = (user: User) => {
    if (selectedMembers.find((m) => m._id === user._id)) {
      setSelectedMembers(selectedMembers.filter((m) => m._id !== user._id));
    } else {
      setSelectedMembers([...selectedMembers, user]);
      setSearchResults(searchResults.filter((u) => u._id !== user._id));
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Please enter a group name');
      return;
    }
    if (selectedMembers.length < 1) {
      toast.error('Please add at least 1 member');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post('/groups', {
        name: name.trim(),
        description: description.trim(),
        members: selectedMembers.map((m) => m._id),
      });
      if (data.success) {
        toast.success('Group created!');
        await fetchConversations();
        onClose();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create group');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Group" size="md">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Group Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="My Awesome Group"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-field resize-none"
            rows={2}
            placeholder="What's this group about?"
          />
        </div>

        {/* Selected members */}
        {selectedMembers.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Members ({selectedMembers.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {selectedMembers.map((m) => (
                <span
                  key={m._id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-xs"
                >
                  {m.username}
                  <button onClick={() => toggleMember(m)} className="hover:text-red-500">
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Search users */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Add Members
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="input-field"
            placeholder="Search users..."
          />
          {searchResults.length > 0 && (
            <div className="mt-2 max-h-32 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg">
              {searchResults.map((u) => (
                <button
                  key={u._id}
                  onClick={() => toggleMember(u)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
                >
                  <div className="w-7 h-7 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                    {u.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-gray-900 dark:text-white">{u.username}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={isLoading}
            className="flex-1 btn-primary"
          >
            {isLoading ? 'Creating...' : 'Create Group'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CreateGroupModal;
