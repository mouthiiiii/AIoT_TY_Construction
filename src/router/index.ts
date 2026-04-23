import { createRouter, createWebHashHistory } from 'vue-router'
import { postVerifytoken } from '../api/login'
import { useLoginStore } from '../stores/loginStore'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
    {
        path: '/',
        redirect: '/Login'
    },
    {
        path: '/Login',
        name: 'Login',
        component: () => import('../views/Login.vue')
    },
    {
        path: '/Log',
        name: 'Log',
        component: () => import('../views/Log.vue'),
        children: [
            {
                path: '',
                name: 'List',
                component: () => import('../views/log/List.vue')
            },
            {
                path: 'Detail',
                name: 'Detail',
                component: () => import('../views/log/Detail.vue')
            }
        ]
    },
    {
        path: '/Evaluate',
        name: 'Evaluate',
        component: () => import('../views/Evaluate.vue'),
        children: [
            {
                path: '',
                name: 'Input',
                component: () => import('../views/evaluate/Input.vue')
            },
            {
                path: 'Output',
                name: 'Output',
                component: () => import('../views/evaluate/Output.vue')
            }
        ]
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})


async function returnCheckToken() {
  const loginStore = useLoginStore()
  const token = loginStore.access_token;
  try {
    await postVerifytoken({
      'access-token': token
    })
    return true;
  } catch(error) {
    console.error(error)
    return false;
  }
}

router.beforeEach(async(to) => {
  console.log("to", to.path);
  if(to.path === "/Login") {
    return true;
  }
  const hasAvailableToken = await returnCheckToken();
  if(!hasAvailableToken) {
    return { name: "Login" };
  }
  return true
})

export default router