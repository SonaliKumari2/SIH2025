import React from 'react';
import Card from '../components/ui/Card';
import SectionHeader from '../components/ui/SectionHeader';
import { AcademicCapIcon } from '@heroicons/react/24/outline';

const Learn = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <SectionHeader
        title="Learning Hub"
        description="Expand your knowledge and skills in environmental sustainability"
        className="mb-8"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coming Soon Card */}
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AcademicCapIcon className="w-8 h-8 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">
            Learning Modules
          </h3>
          <p className="text-neutral-600 mb-4">
            Interactive courses and tutorials on environmental topics are coming
            soon!
          </p>
          <div className="bg-primary-50 rounded-lg p-4">
            <p className="text-sm text-primary-700">
              🚧 Under Development - Stay tuned for exciting learning content!
            </p>
          </div>
        </Card>

        {/* Future Features Preview */}
        <Card className="p-8">
          <h3 className="text-xl font-semibold text-neutral-900 mb-4">
            What's Coming Soon
          </h3>
          <ul className="space-y-3">
            <li className="flex items-center text-neutral-700">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Interactive video lessons
            </li>
            <li className="flex items-center text-neutral-700">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Downloadable resources
            </li>
            <li className="flex items-center text-neutral-700">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Quizzes and assessments
            </li>
            <li className="flex items-center text-neutral-700">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Progress tracking
            </li>
            <li className="flex items-center text-neutral-700">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              Certification system
            </li>
          </ul>
        </Card>
      </div>

      {/* Placeholder for future content */}
      <div className="mt-8">
        <Card className="p-6">
          <div className="text-center text-neutral-500">
            <p className="text-lg mb-2">📚 Learning Content Area</p>
            <p className="text-sm">
              This space will be filled with engaging educational content to
              help you become an environmental champion!
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Learn;

