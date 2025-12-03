import { useQuery } from "@tanstack/react-query";
import supabase from "./supabase-client.js";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
function App() {
  const [newTodo, setNewTodo] = useState("");
  const queryClient = useQueryClient();

  //ดึงข้อมูล todo จาก Supabase
  const { data: todoList = [] } = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("TodoList").select("*");
      if (error) throw error;
      return data;
    },
  });

  const addTodoMutation = useMutation({
    mutationFn: async (newTodoData) => {
      const { data, error } = await supabase
        .from("TodoList")
        .insert([newTodoData])
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // รีเฟรชข้อมูลใหม่หลังเพิ่มสำเร็จ
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      setNewTodo(""); // เคลียร์ input
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: async ({ id, isCompleted }) => {
      const { error } = await supabase
        .from("TodoList")
        .update({ isCompleted: !isCompleted })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      // รีเฟรชข้อมูลใหม่หลังอัพเดทสำเร็จ
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from("TodoList").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      // รีเฟรชข้อมูลใหม่หลังลบสำเร็จ
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const addTodo = async () => {
    if (!newTodo.trim()) return;

    addTodoMutation.mutate({
      name: newTodo,
      isCompleted: false,
    });
  };

  const completeTask = async (id, isCompleted) => {
    completeTaskMutation.mutate({ id, isCompleted });
  };
  const deleteTask = async (id) => {
    deleteTaskMutation.mutate(id);
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-2xl space-y-6">
      <h1 className="text-4xl font-extrabold text-gray-900 text-center border-b-2 pb-3 border-indigo-100">
        📝 Todo List
      </h1>

      <div className="flex space-x-3">
        <input
          type="text"
          placeholder="New todo item..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          className="flex-grow p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150 ease-in-out placeholder-gray-500 text-gray-900"
        />
        <button
          onClick={addTodo}
          className="px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition duration-150 ease-in-out whitespace-nowrap"
        >
          ➕ Add
        </button>
      </div>

      <ul className="space-y-3 pt-2">
        {todoList.map(
          (todo) =>
            todo && (
              <li
                key={todo.id}
                className="p-3 bg-gray-50 rounded-lg shadow-sm flex justify-between items-center text-gray-700"
              >
                <span
                  className={
                    todo.isCompleted ? "line-through text-gray-400" : ""
                  }
                >
                  {todo.name}
                </span>

                <div className="flex space-x-3">
                  <button
                    className="text-green-600 hover:text-green-800 cursor-pointer"
                    onClick={() => completeTask(todo.id, todo.isCompleted)}
                  >
                    {todo.isCompleted ? "Undo" : "Complete"}
                  </button>

                  <button
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                    onClick={() => deleteTask(todo.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            )
        )}
      </ul>
    </div>
  );
}

export default App;
