import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import SectionHeader from '../components/ui/SectionHeader';
import Stat from '../components/ui/Stat';

const Impact = () => {
  const impactStats = [
    {
      number: '25,000+',
      label: 'Active Students',
      description: 'Students across India tracking their environmental impact',
    },
    {
      number: '800+',
      label: 'Partner Schools',
      description: 'Schools and colleges from metros to rural areas',
    },
    {
      number: '1.2L',
      label: 'Trees Planted',
      description: 'Saplings planted across 15+ Indian states',
    },
    {
      number: '3.8L',
      label: 'Kg CO2 Reduced',
      description: 'Carbon emissions prevented annually across India',
    },
  ];

  const successStories = [
    {
      name: 'Priya Sharma',
      school: 'Indian Institute of Technology Delhi',
      location: 'New Delhi, Delhi',
      story:
        'EcoQuest helped me reduce my carbon footprint by 45% in 8 months. The app guided me to use public transport, reduce plastic use, and start rainwater harvesting at home.',
      impact: 'Saved 2,800 litres of water monthly',
    },
    {
      name: 'Arjun Patel',
      school: 'University of Mumbai',
      location: 'Mumbai, Maharashtra',
      story:
        'Through EcoQuest challenges, I started composting kitchen waste and organized tree plantation drives in my locality. Now our entire building follows sustainable practices.',
      impact: 'Planted 150+ trees, reduced waste by 60%',
    },
    {
      name: 'Kavya Nair',
      school: 'National Institute of Technology Calicut',
      location: 'Kozhikode, Kerala',
      story:
        'EcoQuest connected me with local environmental groups. I now lead monthly beach cleanups at Kozhikode beach and have started a plastic-free campus initiative.',
      impact: 'Organized 18 cleanups, collected 500kg plastic waste',
    },
  ];

  const schoolsColleges = [
    {
      name: 'IIT Delhi',
      type: 'Institute of Technology',
      students: '8,000+',
      impact: 'Achieved 40% reduction in campus energy consumption',
      logo: '🏛️',
    },
    {
      name: 'University of Delhi',
      type: 'Central University',
      students: '1,32,000+',
      impact: 'Implemented zero-waste policy across 77 colleges',
      logo: '📚',
    },
    {
      name: 'Jadavpur University',
      type: 'State University',
      students: '12,000+',
      impact: 'Launched Bengal\'s largest student-led green initiative',
      logo: '🌱',
    },
    {
      name: 'Anna University',
      type: 'Technical University',
      students: '2,00,000+',
      impact: 'Pioneered solar energy adoption across Tamil Nadu campuses',
      logo: '☀️',
    },
    {
      name: 'Jamia Millia Islamia',
      type: 'Central University',
      students: '22,000+',
      impact: 'Created India\'s first plastic-free university campus',
      logo: '♻️',
    },
    {
      name: 'Pune University',
      type: 'State University',
      students: '6,12,000+',
      impact: 'Established 200+ rain water harvesting systems',
      logo: '💧',
    },
  ];

  const ngoPartners = [
    {
      name: 'Centre for Science and Environment',
      focus: 'Environmental Research',
      partnership: 'Air quality monitoring and sustainable development programs',
      logo: '🔬',
    },
    {
      name: 'Greenpeace India',
      focus: 'Environmental Activism',
      partnership: 'Climate action campaigns and renewable energy advocacy',
      logo: '🌍',
    },
    {
      name: 'Wildlife Trust of India',
      focus: 'Wildlife Conservation',
      partnership: 'Biodiversity protection and habitat restoration projects',
      logo: '🐅',
    },
    {
      name: 'Chintan Environmental Research',
      focus: 'Waste Management',
      partnership: 'Zero waste programs and circular economy initiatives',
      logo: '♻️',
    },
    {
      name: 'Bhumi',
      focus: 'Environmental Education',
      partnership: 'Student volunteer programs and community engagement',
      logo: '🌱',
    },
    {
      name: 'Toxics Link',
      focus: 'Environmental Health',
      partnership: 'Pollution control and chemical safety awareness',
      logo: '🛡️',
    },
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeader
          title="Our Impact Across India"
          description="See how EcoQuest users from Kashmir to Kanyakumari are making a real difference in India's environmental challenges"
          className="mb-16"
        />

        {/* Impact Stats */}
        <section className="mb-20" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            Impact Statistics
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {impactStats.map((stat, index) => (
              <Stat
                key={index}
                number={stat.number}
                label={stat.label}
                description={stat.description}
              />
            ))}
          </div>
        </section>

        {/* Success Stories */}
        <section className="mb-20" aria-labelledby="stories-heading">
          <SectionHeader
            title="Student Success Stories"
            description="Real Indian students making real impact with EcoQuest across the nation"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {successStories.map((story, index) => (
              <Card key={index}>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-neutral-900">
                    {story.name}
                  </h3>
                  <p className="text-sm text-primary-600 font-medium">
                    {story.school}
                  </p>
                  <p className="text-sm text-neutral-600">{story.location}</p>
                </div>
                <p className="text-neutral-600 mb-4 italic">"{story.story}"</p>
                <div className="bg-primary-50 rounded-lg p-3">
                  <p className="text-sm font-medium text-primary-800">
                    {story.impact}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Schools & Colleges Section */}
        <section className="mb-20" aria-labelledby="schools-heading">
          <SectionHeader
            title="Indian Schools & Universities"
            description="Leading Indian educational institutions partnering with EcoQuest to create sustainable campuses"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schoolsColleges.map((school, index) => (
              <Card key={index} hover>
                <div className="text-center">
                  <div className="text-4xl mb-3">{school.logo}</div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                    {school.name}
                  </h3>
                  <p className="text-sm text-neutral-600 mb-2">{school.type}</p>
                  <p className="text-sm text-primary-600 font-medium mb-3">
                    {school.students} students
                  </p>
                  <p className="text-sm text-neutral-600">{school.impact}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* NGO Partners Section */}
        <section className="mb-20" aria-labelledby="ngos-heading">
          <SectionHeader
            title="Indian NGO Partners"
            description="Collaborating with leading Indian environmental organizations to address local challenges"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ngoPartners.map((ngo, index) => (
              <Card key={index} hover>
                <div className="text-center">
                  <div className="text-4xl mb-3">{ngo.logo}</div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-1">
                    {ngo.name}
                  </h3>
                  <p className="text-sm text-neutral-600 mb-3">{ngo.focus}</p>
                  <p className="text-sm text-neutral-600">{ngo.partnership}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Environmental Impact Visualization */}
        <section className="mb-20" aria-labelledby="visualization-heading">
          <div className="bg-gradient-to-br from-primary-50 to-green-100 rounded-2xl p-8">
            <SectionHeader
              title="Environmental Impact Across India"
              description="Measurable results from our Indian student community's collective actions"
              className="mb-8"
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-4">
                  Carbon Footprint Reduction
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-700">Public Transport Usage</span>
                    <div className="flex items-center">
                      <div className="w-32 bg-neutral-200 rounded-full h-2 mr-3">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: '68%' }}
                        />
                      </div>
                      <span className="text-sm font-medium">68%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-700">Water Conservation</span>
                    <div className="flex items-center">
                      <div className="w-32 bg-neutral-200 rounded-full h-2 mr-3">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: '78%' }}
                        />
                      </div>
                      <span className="text-sm font-medium">78%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-700">Plastic Waste Reduction</span>
                    <div className="flex items-center">
                      <div className="w-32 bg-neutral-200 rounded-full h-2 mr-3">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: '82%' }}
                        />
                      </div>
                      <span className="text-sm font-medium">82%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-4">
                  Community Actions Across India
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <svg
                        className="w-6 h-6 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">
                        Tree Plantation Drives
                      </p>
                      <p className="text-sm text-neutral-600">
                        1.2L+ saplings across 15 states
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <svg
                        className="w-6 h-6 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">
                        River & Beach Cleanups
                      </p>
                      <p className="text-sm text-neutral-600">
                        450+ cleanups from Ganga to Marina Beach
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <svg
                        className="w-6 h-6 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-neutral-900">
                        Solar Energy Adoption
                      </p>
                      <p className="text-sm text-neutral-600">
                        2,500+ households switched to solar
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center" aria-labelledby="cta-heading">
          <Card>
            <h2
              id="cta-heading"
              className="text-2xl font-semibold text-neutral-900 mb-4"
            >
              Be Part of the Solution
            </h2>
            <p className="text-neutral-600 mb-6">
              Join thousands of Indian students who are already making a difference.
              From the Himalayas to the coastlines, your actions matter for India's future.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button as="a" href="/contact" size="lg">
                Request a Demo
              </Button>
              <Button as="a" href="/features" variant="secondary" size="lg">
                Learn More
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default Impact;
