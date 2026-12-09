            //  MAP DATA STRUCTURE  //                   ( KEY AND VALUE)
            
            
  #include<iostream>                                // (map store key in unique and sorted order similar to set data structure ) 
  #include<map>
 using namespace std;
 int main(){ 
 
 // map<int,pair<int,int>>mpp;              // map declration


 map<int,int>mpp;
mpp[1] = 2;
mpp.insert({3,1});
mpp.insert({5,4});

//cout<<mpp[5];              // it print 4 because i store the value on 5

// cout<<mpp[4];          // it can return null value because  no 4 value in first 

auto it = mpp.find(3);
cout << (*it).second;
    

//for(auto it : mpp){                               // this loop is use in no.1 declration of map
//    cout << it.first << " " << it.second << endl;
//}


// map<pair<int,int>,int>mpp;
// mpp[{2,3}] = 10;
//
//   for(auto it : mpp){                                   // this loop is use in no.2 declration of map
//        cout << it.first.first << " "<< it.first.second << " "<< it.second << endl;
//    }

}
           