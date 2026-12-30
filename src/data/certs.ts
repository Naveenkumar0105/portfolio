export type Cert = { title: string; issuer: string; image: string; url: string; partOf?: string }

export const certs: Cert[] = [
  { title: 'AI for Everyone', issuer: 'DeepLearning.AI', image: 'ai-for-everyone.png', url: 'https://coursera.org/verify/3K9AY5RV4E3F' },
  { title: 'Supervised Machine Learning', issuer: 'Stanford / DeepLearning.AI', image: 'supervised-machine-learning.png', partOf: 'Machine Learning Specialization', url: 'https://coursera.org/verify/KV3A6DBTMBZQ' },
  { title: 'Advanced Learning Algorithms', issuer: 'Stanford / DeepLearning.AI', image: 'advanced-learning-algorithms.png', partOf: 'Machine Learning Specialization', url: 'https://coursera.org/verify/SK4MDBCETF4W' },
  { title: 'Unsupervised Learning, Recommenders & RL', issuer: 'Stanford / DeepLearning.AI', image: 'unsupervised-learning.png', partOf: 'Machine Learning Specialization', url: 'https://coursera.org/verify/7646WP8YS2UL' },
  { title: 'Machine Learning Specialization', issuer: 'Stanford / DeepLearning.AI', image: 'machine-learning.png', url: 'https://coursera.org/verify/specialization/QYULVAZAR22F' },
  { title: 'Build with AI', issuer: 'LinkedIn Learning', image: 'build-with-ai.png', url: 'https://www.linkedin.com/learning/certificates/66624ccee3e11d72381d74e2bf39461a217043f651ec89bb885cedd33019407b?trk=share_certificate' },
]
