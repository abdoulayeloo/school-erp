import { PrismaClient, SchoolCycle, UserRole, Gender } from '../app/generated/prisma';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Starting seed...');

    // 1. Create School
    const school = await prisma.school.create({
        data: {
            name: 'Lycée d\'Excellence Birago Diop',
            address: 'Point E, Dakar',
            phone: '+221 33 824 07 43',
            email: 'contact@biragodiop.sn',
            cycle: SchoolCycle.SECONDAIRE,
        },
    });
    console.log(`🏫 Created school: ${school.name}`);

    // 2. Create School Year
    const year = await prisma.schoolYear.create({
        data: {
            name: '2024-2025',
            startDate: new Date('2024-10-01'),
            endDate: new Date('2025-07-31'),
            isCurrent: true,
            schoolId: school.id,
            terms: {
                create: [
                    {
                        name: 'Semestre 1',
                        startDate: new Date('2024-10-01'),
                        endDate: new Date('2025-02-14'),
                    },
                    {
                        name: 'Semestre 2',
                        startDate: new Date('2025-02-15'),
                        endDate: new Date('2025-07-31'),
                    },
                ],
            },
        },
        include: { terms: true },
    });
    console.log(`📅 Created school year: ${year.name}`);

    // 3. Create Classes
    const classesData = [
        { name: '2nde S1', level: '2nde' },
        { name: '2nde S2', level: '2nde' },
        { name: '1ère S1', level: '1ère' },
        { name: '1ère S2', level: '1ère' },
        { name: 'Tle S1', level: 'Terminale' },
        { name: 'Tle S2', level: 'Terminale' },
    ];

    const createdClasses = [];
    for (const c of classesData) {
        const newClass = await prisma.class.create({
            data: {
                name: c.name,
                level: c.level,
                schoolId: school.id,
            },
        });
        createdClasses.push(newClass);
    }
    console.log(`📚 Created ${createdClasses.length} classes`);

    // 4. Create Subjects
    const subjectsData = [
        { name: 'Mathématiques', code: 'MATH', coefficient: 5 },
        { name: 'Physique-Chimie', code: 'PC', coefficient: 5 },
        { name: 'SVT', code: 'SVT', coefficient: 4 },
        { name: 'Français', code: 'FR', coefficient: 3 },
        { name: 'Anglais', code: 'ANG', coefficient: 3 },
        { name: 'Histoire-Géo', code: 'HG', coefficient: 3 },
        { name: 'Philosophie', code: 'PHILO', coefficient: 2 },
        { name: 'EPS', code: 'EPS', coefficient: 2 },
    ];

    for (const s of subjectsData) {
        await prisma.subject.create({
            data: {
                ...s,
                schoolId: school.id,
            },
        });
    }
    console.log(`📖 Created ${subjectsData.length} subjects`);

    // 5. Create Students (in 2nde S1)
    const class2S1 = createdClasses.find((c) => c.name === '2nde S1');
    if (class2S1) {
        const studentsData = [
            { firstName: 'Mamadou', lastName: 'Diop', gender: Gender.MALE },
            { firstName: 'Aminata', lastName: 'Sow', gender: Gender.FEMALE },
            { firstName: 'Fatou', lastName: 'Ndiaye', gender: Gender.FEMALE },
            { firstName: 'Oumar', lastName: 'Fall', gender: Gender.MALE },
            { firstName: 'Aïcha', lastName: 'Ba', gender: Gender.FEMALE },
        ];

        for (let i = 0; i < studentsData.length; i++) {
            const s = studentsData[i];
            await prisma.student.create({
                data: {
                    matricule: `2024-2S1-${i + 1}`,
                    firstName: s.firstName,
                    lastName: s.lastName,
                    dateOfBirth: new Date('2009-01-01'),
                    gender: s.gender,
                    schoolId: school.id,
                    classId: class2S1.id,
                },
            });
        }
        console.log(`🎓 Enrolled ${studentsData.length} students in 2nde S1`);
    }

    // 6. Create Admin User
    await prisma.user.create({
        data: {
            email: 'admin@biragodiop.sn',
            firstName: 'Admin',
            lastName: 'Principal',
            role: UserRole.ADMIN,
            schoolId: school.id,
        }
    });

    console.log('✅ Seed completed successfully');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
