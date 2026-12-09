                //  SET  CONTAINER  //                store everything in sorted and store unique is known as set con               
               
// #include<iostream>                 //  ( unordered_set<int>st; similar as set but store element in random fashion )
//  #include<set>
// using namespace std;
// int main(){
// 	set<int>st;
// 	st.emplace(1);                    //emplace and insert both are used in set
//	st.insert(5);
//	st.insert(8);
//	st.insert(8);
//	st.insert(7); 
//	st.erase(5);            // erase element

//	auto it = st.find(5);     // if element present in set then print 5
//	cout<<*it<<endl; 

//	int cnt =  st.count(5);    // count elemnt those in set
//	cout<<cnt<<endl; 
	                  
// 	for(int i: st){             // {1,5,7,8} print in sorted and unique 
// 		cout<<i<<" ";
//	 }
// }
 
 
 
 
//               // MULTISET   //            // everything is same as set but only store duplicate element also
//    #include<iostream>
//  #include<set>
// using namespace std;
// int main(){            
// 
// multiset<int>ms;
// ms.insert(1);
// ms.insert(5);
// ms.insert(8);
// ms.insert(8);
// ms.insert(7); 
// 
// 
// // ms.erase(8);            // it is erase all total element of 8
// 
// int cnt = ms.count(7);   // count all 8
// 
//cout<<cnt<<endl;

// ms.erase(ms.find(8));         // only one 8's erase

//auto it = ms.find(1);
//ms.erase(it, next(it, 3));
//
// 
//  for(int i: ms){
// 	cout<<i<<" ";
// 	
//  }   
//}



#include <iostream>
#include <vector>
#include <map>
using namespace std;
int main() {
	map<int,int>mp;
	vector<int>ans;
  int nums[6] = {2,0,2,1,1,0};
  for(int i : nums){
      mp[i]++;
  }
  for(auto i : mp){
    for(int j = 0; j<i.second; j++){
     ans.push_back(i.first);   
    }  
  }
  for(int i : ans){
  	cout<<i<<" ";
  }

    return 0;
}
               
               