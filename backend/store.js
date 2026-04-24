const bcrypt = require('bcryptjs');

// In-memory stores
let sensors = [];
let qualities = [];
let users = [];

let sensorId = 1;
let qualityId = 1;
let userId = 1;

// ---- Sensor Store ----
const SensorStore = {
    create: async (data) => {
        const doc = { _id: String(sensorId++), ...data, createdAt: new Date(), updatedAt: new Date() };
        sensors.push(doc);
        return doc;
    },
    find: (query = {}) => {
        let result = sensors.filter((item) => {
            for (const key in query) {
                if (key === 'createdAt' && query[key].$gte) {
                    if (new Date(item.createdAt) < new Date(query[key].$gte)) return false;
                } else if (item[key] !== query[key]) {
                    return false;
                }
            }
            return true;
        });

        return {
            sort: (sortObj) => {
                const key = Object.keys(sortObj)[0];
                const order = sortObj[key];
                result = result.sort((a, b) => {
                    const av = new Date(a[key]).getTime();
                    const bv = new Date(b[key]).getTime();
                    return order === 1 ? av - bv : bv - av;
                });
                return {
                    limit: (n) => {
                        result = result.slice(0, n);
                        return {
                            then: (resolve) => resolve(result),
                        };
                    },
                    then: (resolve) => resolve(result),
                };
            },
            then: (resolve) => resolve(result),
        };
    },
    findOne: (query = {}) => {
        let result = [...sensors];
        for (const key in query) {
            if (key === '_id') {
                result = result.filter((i) => String(i._id) === String(query[key]));
            } else if (key === 'username') {
                result = result.filter((i) => i.username === query[key]);
            }
        }
        return {
            sort: (sortObj) => {
                const key = Object.keys(sortObj)[0];
                const order = sortObj[key];
                result = result.sort((a, b) => {
                    const av = new Date(a[key]).getTime();
                    const bv = new Date(b[key]).getTime();
                    return order === 1 ? av - bv : bv - av;
                });
                return {
                    then: (resolve) => resolve(result[0] || null),
                };
            },
            then: (resolve) => resolve(result[0] || null),
        };
    },
    findByIdAndDelete: async (id) => {
        sensors = sensors.filter((i) => String(i._id) !== String(id));
        return { deletedCount: 1 };
    },
};

// ---- Quality Store ----
const QualityStore = {
    create: async (data) => {
        const doc = { _id: String(qualityId++), ...data, createdAt: new Date(), updatedAt: new Date() };
        qualities.push(doc);
        return doc;
    },
    find: (query = {}) => {
        let result = qualities.filter((item) => {
            for (const key in query) {
                if (item[key] !== query[key]) return false;
            }
            return true;
        });
        return {
            sort: (sortObj) => {
                const key = Object.keys(sortObj)[0];
                const order = sortObj[key];
                result = result.sort((a, b) => {
                    const av = new Date(a[key]).getTime();
                    const bv = new Date(b[key]).getTime();
                    return order === 1 ? av - bv : bv - av;
                });
                return {
                    then: (resolve) => resolve(result),
                };
            },
            then: (resolve) => resolve(result),
        };
    },
};

// ---- User Store ----
const UserStore = {
    create: async (data) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(data.password, salt);
        const doc = {
            _id: String(userId++),
            username: data.username,
            password: hashedPassword,
            role: data.role || 'admin',
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        users.push(doc);
        return {
            ...doc,
            matchPassword: async (enteredPassword) => {
                return await bcrypt.compare(enteredPassword, doc.password);
            },
        };
    },
    findOne: (query = {}) => {
        let result = users.filter((i) => i.username === query.username);
        const user = result[0] || null;
        if (!user) return { then: (resolve) => resolve(null) };
        return {
            select: (fields) => {
                if (fields === '-password') {
                    const { password, ...rest } = user;
                    return { then: (resolve) => resolve(rest) };
                }
                return { then: (resolve) => resolve(user) };
            },
            then: (resolve) =>
                resolve({
                    ...user,
                    matchPassword: async (enteredPassword) => {
                        return await bcrypt.compare(enteredPassword, user.password);
                    },
                }),
        };
    },
    findById: (id) => {
        const user = users.find((i) => String(i._id) === String(id));
        if (!user) return { select: () => ({ then: (resolve) => resolve(null) }) };
        return {
            select: (fields) => {
                if (fields === '-password') {
                    const { password, ...rest } = user;
                    return { then: (resolve) => resolve(rest) };
                }
                return { then: (resolve) => resolve(user) };
            },
        };
    },
};

module.exports = {
    Sensor: SensorStore,
    Quality: QualityStore,
    User: UserStore,
};

