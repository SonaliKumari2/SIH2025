import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gamificationApi } from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const CATEGORIES = [
  { value: 'all', label: 'All Categories', icon: '🌍' },
  { value: 'waste', label: 'Waste Management', icon: '♻️' },
  { value: 'water', label: 'Water Conservation', icon: '💧' },
  { value: 'energy', label: 'Energy Saving', icon: '⚡' },
  { value: 'biodiversity', label: 'Biodiversity', icon: '🌿' },
];

const Challenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [filteredChallenges, setFilteredChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchChallenges();
  }, []);

  useEffect(() => {
    filterChallenges();
  }, [challenges, selectedCategory, searchTerm]);

  const fetchChallenges = async () => {
    try {
      setLoading(true);
      const response = await gamificationApi.getAvailableChallenges();
      setChallenges(response.data.challenges || []);
    } catch (err) {
      setError('Failed to fetch challenges');
      console.error('Error fetching challenges:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterChallenges = () => {
    let filtered = challenges;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(
        challenge => challenge.templateId?.category === selectedCategory
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        challenge =>
          challenge.templateId?.title
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          challenge.templateId?.description
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    setFilteredChallenges(filtered);
  };

  const getCategoryIcon = category => {
    const cat = CATEGORIES.find(c => c.value === category);
    return cat ? cat.icon : '🌍';
  };

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isExpiringSoon = endDate => {
    const end = new Date(endDate);
    const now = new Date();
    const diffDays = (end - now) / (1000 * 60 * 60 * 24);
    return diffDays <= 3 && diffDays > 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading challenges...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Error Loading Challenges
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchChallenges}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🎯 Environmental Challenges
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Take on eco-friendly challenges, earn points, and make a positive
            impact on our environment!
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <label htmlFor="search" className="sr-only">
                Search challenges
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-400">🔍</span>
                </div>
                <input
                  type="text"
                  id="search"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500"
                  placeholder="Search challenges..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(category => (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.value
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category.icon} {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredChallenges.length} of {challenges.length}{' '}
            challenges
          </p>
        </div>

        {/* Challenges Grid */}
        {filteredChallenges.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No challenges found
            </h3>
            <p className="text-gray-600">
              {searchTerm || selectedCategory !== 'all'
                ? 'Try adjusting your filters to see more challenges.'
                : 'Check back later for new challenges!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredChallenges.map(challenge => {
              const template = challenge.templateId;
              const expiringSoon = isExpiringSoon(challenge.endAt);

              return (
                <Card
                  key={challenge._id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">
                          {getCategoryIcon(template?.category)}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          {template?.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {template?.points} pts
                        </div>
                        {template?.requiresProof && (
                          <div className="text-xs text-gray-500">
                            📸 Proof required
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {template?.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {template?.description}
                    </p>

                    {/* Timeline */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <span>Ends: {formatDate(challenge.endAt)}</span>
                      {expiringSoon && (
                        <span className="text-orange-600 font-medium">
                          ⏰ Expires soon!
                        </span>
                      )}
                    </div>

                    {/* Submission Info */}
                    <div className="text-xs text-gray-500 mb-4">
                      Max submissions:{' '}
                      {challenge.maxSubmissionsPerUser || 'Unlimited'}
                    </div>

                    {/* Action */}
                    <Link
                      to={`/challenges/${challenge._id}`}
                      className="block w-full"
                    >
                      <Button className="w-full">Take Challenge</Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Challenges;
