import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import SectionHeader from '../components/ui/SectionHeader';

const About = () => {
  const whyItMatters = [
    {
      title: 'Climate Crisis is Real',
      description:
        'The world is facing unprecedented environmental challenges. Students today will inherit a planet that needs immediate action to combat climate change, pollution, and resource depletion.',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      ),
    },
    {
      title: 'Students are the Future',
      description:
        'Young people have the power to drive change. By empowering students with knowledge, tools, and community support, we can create a generation of environmental leaders.',
      icon: (
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      ),
    },
    {
      title: 'Education Drives Action',
      description:
        'When students understand the impact of their actions and see tangible results, they become motivated to make sustainable choices that benefit both themselves and the planet.',
      icon: (
        <svg
          className="w-8 h-8"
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
      ),
    },
  ];

  const values = [
    {
      title: 'Accessibility',
      description:
        'We believe environmental action should be accessible to every student, regardless of background or resources.',
    },
    {
      title: 'Community',
      description:
        'Real change happens when people come together. We foster supportive communities around shared environmental goals.',
    },
    {
      title: 'Science-Based',
      description:
        'Our recommendations and tools are grounded in scientific research and environmental best practices.',
    },
    {
      title: 'Action-Oriented',
      description:
        'We focus on practical, measurable actions that create real environmental impact and positive change.',
    },
  ];

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <SectionHeader
          title="About EcoQuest"
          description="Empowering students and communities to create a sustainable future"
          className="mb-16"
        />

        {/* Mission Section */}
        <section className="mb-20" aria-labelledby="mission-heading">
          <Card className="mb-12">
            <h2
              id="mission-heading"
              className="text-2xl font-semibold text-neutral-900 mb-4"
            >
              Our Mission
            </h2>
            <p className="text-neutral-600 mb-4">
              At EcoQuest, we believe that every student has the power to make a
              positive impact on our planet. Our mission is to provide the
              tools, knowledge, and community support needed to turn
              environmental awareness into meaningful action.
            </p>
            <p className="text-neutral-600">
              We're building a platform that makes sustainability accessible,
              engaging, and rewarding for students, regardless of their current
              level of environmental knowledge or commitment.
            </p>
          </Card>
        </section>

        {/* Why It Matters Section */}
        <section className="mb-20" aria-labelledby="why-matters-heading">
          <SectionHeader
            title="Why It Matters"
            description="Understanding the urgency and importance of environmental action"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {whyItMatters.map((item, index) => (
              <Card key={index} hover>
                <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center mb-4 text-primary-600">
                  {item.icon}
                </div>
                <h3 className="text-xl font-semibold text-neutral-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-neutral-600">{item.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Story Section */}
        <section className="mb-20" aria-labelledby="story-heading">
          <Card>
            <h2
              id="story-heading"
              className="text-2xl font-semibold text-neutral-900 mb-4"
            >
              Our Story
            </h2>
            <p className="text-neutral-600 mb-4">
              EcoQuest was born from a simple observation: while many students
              care about the environment, they often feel overwhelmed by the
              complexity of environmental issues and unsure about where to
              start.
            </p>
            <p className="text-neutral-600 mb-4">
              Our founders, a team of environmental scientists, educators, and
              developers, came together to create a solution that would bridge
              the gap between environmental concern and environmental action.
            </p>
            <p className="text-neutral-600">
              Today, EcoQuest serves as a comprehensive platform that guides
              students through their sustainability journey, from initial
              awareness to meaningful impact.
            </p>
          </Card>
        </section>

        {/* Values Section */}
        <section className="mb-20" aria-labelledby="values-heading">
          <SectionHeader
            title="Our Values"
            description="The principles that guide everything we do"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <Card key={index}>
                <h3 className="text-lg font-semibold text-primary-600 mb-2">
                  {value.title}
                </h3>
                <p className="text-neutral-600">{value.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="text-center" aria-labelledby="cta-heading">
          <Card>
            <h2
              id="cta-heading"
              className="text-2xl font-semibold text-neutral-900 mb-4"
            >
              Join Our Mission
            </h2>
            <p className="text-neutral-600 mb-6">
              Whether you're a student just starting your sustainability journey
              or an educator looking to amplify your environmental education
              efforts, EcoQuest provides the tools and community you need to
              make a real difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button as="a" href="/contact" size="lg">
                Request a Demo
              </Button>
              <Button as="a" href="/features" variant="secondary" size="lg">
                Explore Features
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default About;
