const cl = console.log;
const todocontainer = document.getElementById('todocontainer')
const inputform = document.getElementById('inputform')
const title = document.getElementById('title')
const Completed = document.getElementById('Completed')
const userId = document.getElementById('userId')
const addtodo = document.getElementById('addtodo')
const updatetodo = document.getElementById('updatetodo')
const spinner = document.getElementById('spinner')

let todoArr =[]
let Base_url ='https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app'

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function getconfirmation(msg){
    return  Swal.fire({
  title: msg,
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
})
}

function setIcon(res){
    return res.toString() == 'true' ? `<i class="fa-solid fa-circle-check fa-2x text-success"></i>` : `<i class="fa-solid fa-circle-xmark fa-2x text-danger"></i>`
}

function makeApiCall(url,method,body=null){
    spinner.classList.remove('d-none')

    return fetch(url ,{
        method : method,
        body : body ? JSON.stringify(body) : null,
        headers :{
            "Content-Type" : "application/json",
            Auth : "Token"
        }
    })
    .then(res =>{
        if(!res.ok){
            throw new Error('Something Went Wrong')
        }
        return res.json()
    })
}

async function gettodos () {
    try{
        let Get_url = `${Base_url}/todos.json`

        let data = await makeApiCall(Get_url,'GET',null)
        for (const key in data) {
            todoArr.unshift({...data[key],id:key})
        }

        createtodos(todoArr)

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

gettodos()

function createtodos(arr){
    let result = ''
    arr.forEach((ele,i) =>{
        result +=`<tr id = ${ele.id}>
					<td>${todoArr.length -i}</td>
					<td>${ele.title}</td>
					<td>${setIcon(ele.completed)}</td>
					<td><i role="button" class="fa-solid fa-file-pen fa-2x text-success" onclick="onedit(this)"></i></td>
					<td><i role="button" class="fa-solid fa-trash-can fa-2x text-danger" onclick="onremove(this)"></i></td>
				</tr>`
    })


    todocontainer.innerHTML =result
}

async function onsubmit(ele){
   try{ 
    ele.preventDefault()

    let newobj = {
        title : title.value,
        completed : Completed.value,
        userId : userId.value
    }

    let Post_url = `${Base_url}/todos.json`

    let data = await makeApiCall(Post_url,'POST',newobj)
    newobj.id = data.name
    todoArr.unshift(newobj)
    createNewtodo(newobj)
   }
   catch(err){
    snackbar(err,'error')
   }
   finally{
    spinner.classList.add('d-none')
   }

}


function createNewtodo(res){
    let tr = document.createElement('tr')
    tr.id = res.id


    tr.innerHTML = `<td>${todoArr.length}</td>
					<td>${res.title}</td>
					<td>${setIcon(res.completed)}</td>
					<td><i role="button" class="fa-solid fa-file-pen fa-2x text-success" onclick="onedit(this)"></i></td>
					<td><i role="button" class="fa-solid fa-trash-can fa-2x text-danger" onclick="onremove(this)"></i></td>
				`


    todocontainer.prepend(tr)
    inputform.reset()
    snackbar(`The New Todo with id ${res.id} is added successfull!!`,'success')
}


async function onedit(ele){
   try{
        let editId = ele.closest('tr').id
        localStorage.setItem('EditId',editId)
        let editUrl = `${Base_url}/todos/${editId}.json`

        let data = await makeApiCall(editUrl,'GET',null)
        fetchdata(data)
   }
   catch(err){
    snackbar(err,'error')
   }
   finally{
    spinner.classList.add('d-none')
   }

}
function fetchdata(res){
    title.value = res.title
    Completed.value = res.completed
    userId.value = res.userId

    addtodo.classList.add('d-none')
    updatetodo.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior : 'smooth',
        block : 'start'
    })
}

async function onupdate(){
    try{
        let updateId = localStorage.getItem('EditId')

        let updateObj ={
            title : title.value,
            completed : Completed.value,
            userId : userId.value,
            id : updateId
        }

        let PUT_url = `${Base_url}/todos/${updateId}.json`

        let data = await makeApiCall(PUT_url,'PUT',updateObj)
        updateOnUi(data)
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

function updateOnUi(res){
    let tr = document.getElementById(res.id).children

    tr[1].innerHTML  = res.title
    tr[2].innerHTML  = setIcon(res.completed)

    addtodo.classList.remove('d-none')
    updatetodo.classList.add('d-none')

    inputform.reset()

    let row = document.getElementById(res.id)
    row.scrollIntoView({
        behavior : 'smooth',
        block : 'center'
    })
    row.classList.add('highlight')
    setTimeout(() => {
        row.classList.remove('highlight')
    }, 4000);
}


async function onremove(ele){
   try{

    let removeId = ele.closest('tr').id

    let confirm = await getconfirmation(`Are You Sure You Want To Remove Todo With Id ${removeId} ?`)
    if(confirm.isConfirmed){
        let removeUrl = `${Base_url}/todos/${removeId}.json`

        await makeApiCall(removeUrl,'DELETE',null)

        document.getElementById(removeId).remove()
        todoArr.pop()
        snackbar(`The Todo With Id ${removeId} Is Removed Successfully`,'success')

        let alltr = document.querySelectorAll('#todocontainer tr')

        alltr.forEach((ele,i) =>{
            ele.firstElementChild.innerHTML = todoArr.length - i
        })
    }

   }
   catch(err){
    snackbar(err,'error')
   }
   finally {
    spinner.classList.add('d-none')
   }

}

inputform.addEventListener('submit',onsubmit)
updatetodo.addEventListener('click',onupdate)