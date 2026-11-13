import { defineStore } from 'pinia'

export const useUsersStore = defineStore('users', {

    state: () => ({
        currentUser: null,
        users:[
            {
                id: 1,
                name: 'user',
                email: 'user@example.com',
                password: 'user123',
                role: 'user',
                zone:'zone1'
            },
            {
                id: 2,
                name: 'admin',
                email: 'admin@example.com',
                password: 'admin123',
                role: 'admin',
                zone:'hub'
            }
        ]
    }),
    getters: {
        getCurrentUser: (state) => state.currentUser,
        getUsers: (state) => state.users,
        isUserLogged: (state) => state.currentUser !== null,
        isUserAdmin: (state) => state.currentUser && state.currentUser.role === 'admin'
    },
    actions: {
        login(name, password) {
            const user = this.users.find(user => user.name === name && user.password === password)
            if (user) {
                setCurrentUser(user)
                return true
            } else{
                return false
            }
        },
        setCurrentUser(user) {
            this.currentUser = user
        },
        logout() {
            setCurrentUser(null)
        }

    }

})
